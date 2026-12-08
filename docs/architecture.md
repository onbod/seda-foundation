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

1. `POST /api/v1/donations` validates input (Zod), creates `donations` (PENDING) + `payments` (PROCESSING) rows in one flow, creates a Monime Checkout Session (`POST /v1/checkout-sessions`, amount in minor units, `Idempotency-Key` derived from the donation reference), stores the session id in `payments.checkout_id`, and returns the session's `redirectUrl` as `checkoutUrl`.
2. Donor pays on Monime's hosted checkout. Monime then sends them to `/api/v1/payments/monime/return?reference=…` (POST for success, `&outcome=cancel` on cancel). That endpoint re-reads the session from Monime (`GET /v1/checkout-sessions/:id`), applies a final status if there is one, and 303-redirects to `/donate/thank-you?reference=…` (or `/donate?cancelled=true`).
3. Monime webhook (`checkout_session.completed|cancelled|expired`) → `POST /api/v1/payments/webhooks/monime` → verifies the `monime-signature` header (`t=…,v1=…`, HMAC-SHA256 of `${t}_${rawBody}`, base64, 5-minute tolerance) → inserts `payment_webhooks` row (unique `provider+eventId` = idempotency) → in a DB transaction updates payment + donation + payment_events → on SUCCESSFUL sends Brevo receipt once (`receipt_sent_at` guard).

### Donations from Dash (the dot in `dot/`)

1. `POST /api/v1/donations/dash` records a PENDING donation (`payments.provider = monime-dash`) and returns its `reference` and amount in minor units.
2. The dot takes the payment with Dash's payment sheet, using that reference as the order reference.
3. `POST /api/v1/payments/dash/:reference/confirm` gets the payment's id (checkout session for card, payment code for mobile money, payment for linked account), re-reads it from Monime, checks its reference and amount, and applies the status through the same path as webhooks. Pending mobile money can be confirmed again later. Card sessions are linked to the payment so `checkout_session.*` webhooks also update it.

The frontend never confirms payment; status is polled via `GET /donations/status/:reference`.

### Email (Brevo)

`BrevoService` (global module) wraps Brevo REST API v3: `sendEmail`, `subscribeContact`, `sendDonationReceipt`. Used by auth (password reset), contact, newsletter, payments.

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
