# Dream Big for Children — Architecture

## Overview

Turborepo + pnpm monorepo with three apps and five shared packages.

```
apps/
  web/    Next.js 15 public website (port 3000)
  cms/    Next.js 15 admin dashboard (port 3001)
  api/    NestJS 10 + Fastify REST API (port 4000)
packages/
  database/   Drizzle ORM schema, client, migrations (PostgreSQL/Neon)
  types/       Shared TS types & enums
  validation/  Zod schemas for all API inputs
  ui/          Shared UI primitives (button, card, input, table, badge)
  config/      Shared tsconfig presets
```

## Request flow

- **Public site** → `apps/web` server components fetch `NEXT_PUBLIC_API_URL/api/v1/*`.
- **CMS** → `apps/cms` client components call the same API with `credentials: "include"`; auth is via httpOnly cookies set by the API.
- **API** → NestJS modules under `apps/backend/src` enforce JWT auth + role guards globally; `@Public()` opts out.

## Key flows

### Donations (manual)

There is no online payment integration. The website's `/donate` page lists SEDA's mobile money numbers and bank account (`DONATION_DETAILS` in `apps/web/src/lib/site.ts`; numbers are hidden in production until `confirmed: true`). Donors pay directly. The CMS keeps read-only access to existing donation records (`GET /donations`, `GET /donations/:id`) and the finance reports (`/reports/donations/*`).

The `payments`, `payment_events` and `payment_webhooks` tables from the former Monime integration remain in the schema so historical records are preserved.

### Email (Brevo)

`BrevoService` (global module) wraps Brevo REST API v3: `sendEmail`, `subscribeContact`. Used by auth (password reset), contact, newsletter.

### Auth

- Login → bcrypt verify → JWT access token (15m) + refresh token (7d, stored hashed in `refresh_tokens`, rotated on use).
- Cookies: `dbc_access_token` (path=/), `dbc_refresh_token` (path=/api/v1/auth).
- Roles enforced server-side via `RolesGuard` + `@Roles(...)`; permissions: SUPER_ADMIN > ADMIN > EDITOR/FINANCE/AUTHOR > VIEWER.
- Login lockout after 5 failed attempts (15 min).

### Media

No file storage service. The `media` table holds metadata and a `url` for each item; the CMS can list, edit and delete these records but does not upload files.

## Database

Neon PostgreSQL via Drizzle. Schema in `packages/database/src/schema/`:
`auth.ts` (users, roles, permissions, user_roles, refresh_tokens),
`media.ts` (media, media_folders),
`content.ts` (stories, news, programs, communities, partners, campaigns, donations, payments, contact, newsletter, impact_metrics, site_settings, audit_logs).

Migrations: `pnpm --filter @dbc/database generate` then `migrate` (drizzle-kit).

## API conventions

- Prefix: `/api/v1`, Swagger docs at `/api/docs`.
- Success: `{ success: true, data }`; error: `{ success: false, message, code, details? }`.
- Pagination: `?page=&pageSize=&search=&sort=&order=` → `{ items, total, page, pageSize, totalPages }`.
- Validation: Zod schemas from `@dbc/validation` via `ZodValidationPipe`.

## Environment

See `.env.example`. Never commit real secrets. Frontend only receives `NEXT_PUBLIC_*` vars.
