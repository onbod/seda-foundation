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

### Donations (Monime)

1. `POST /api/v1/donations` validates input (Zod), creates `donations` (PENDING) + `payments` (PROCESSING) rows in one flow, calls Monime checkout API, returns `checkoutUrl`.
2. Donor pays on Monime hosted checkout → redirected back.
3. Monime webhook → `POST /api/v1/payments/webhooks/monime` → verifies HMAC signature → inserts `payment_webhooks` row (unique `provider+eventId` = idempotency) → in a DB transaction updates payment + donation + payment_events → on SUCCESSFUL sends Brevo receipt once (`receipt_sent_at` guard).

The frontend never confirms payment; status is polled via `GET /donations/status/:reference`.

### Email (Brevo)

`BrevoService` (global module) wraps Brevo REST API v3: `sendEmail`, `subscribeContact`, `sendDonationReceipt`. Used by auth (password reset), contact, newsletter, payments.

### Auth

- Login → bcrypt verify → JWT access token (15m) + refresh token (7d, stored hashed in `refresh_tokens`, rotated on use).
- Cookies: `dbc_access_token` (path=/), `dbc_refresh_token` (path=/api/v1/auth).
- Roles enforced server-side via `RolesGuard` + `@Roles(...)`; permissions: SUPER_ADMIN > ADMIN > EDITOR/FINANCE/AUTHOR > VIEWER.
- Login lockout after 5 failed attempts (15 min).

### Media

S3-compatible storage (Cloudflare R2). `POST /media/presign` returns a presigned PUT URL; browser uploads directly; `POST /media/register` records metadata. Files never stored in Postgres.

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
