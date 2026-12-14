# Database

PostgreSQL (Neon) + Drizzle ORM. All tables use UUID PKs (`defaultRandom`) and `timestamptz` timestamps.

## Auth

- `users` — email, name, password_hash (bcrypt), is_active, failed_login_attempts, locked_until, password_reset_token/expires
- `roles` — SUPER_ADMIN, ADMIN, EDITOR, FINANCE, AUTHOR, VIEWER
- `user_roles` — join table
- `refresh_tokens` — hashed refresh tokens with expiry + revocation

## Content

- `stories` / `story_categories` / `story_tags` / `story_tag_assignments` — editorial stories (DRAFT→REVIEW→PUBLISHED→ARCHIVED)
- `news` / `news_categories` — news articles (+ SCHEDULED status, jsonb tags)
- `programs` — programme areas (education, child protection, health, empowerment)
- `communities` + `community_programs` — where SEDA works
- `partners` — partner organisations

## Fundraising

- `campaigns` — name, slug, goal_amount (numeric-as-text), currency, suggested_amounts jsonb, status (DRAFT/ACTIVE/PAUSED/COMPLETED/ARCHIVED), dates, SEO fields
- `campaign_updates` — campaign news posts
- `donations` — unified donation record; `campaign_id NULL` = general donation. Statuses: PENDING, PROCESSING, SUCCESSFUL, FAILED, CANCELLED, REFUNDED. Unique `reference`.
- `payments` — provider (monime), provider_reference, checkout_id, amount, status, method, failure_reason, metadata
- `payment_events` — per-payment event log
- `payment_webhooks` — raw webhook payloads; unique (provider, event_id) for idempotency

## Operations

- `media`, `media_folders` — file metadata and URLs (no file storage service)
- `contact_messages` — website enquiries
- `newsletter_subscribers` — email, consent_at, unsubscribed_at
- `impact_metrics` — admin-managed impact numbers
- `site_settings` — singleton row for org info, SEO, donation defaults, social links
- `audit_logs` — user, action, resource, old/new values, ip, user_agent

## Key constraints & indexes

- Unique: emails, slugs, donation references, webhook (provider, event_id), media storage keys
- Indexes on: statuses, slugs, published_at, campaign_id, created_at, foreign keys used in filters
- FKs with `onDelete: cascade` for owned children, `set null` for optional media/author refs

## Campaign progress rule

`raised = SUM(donations.amount) WHERE campaign_id = ? AND status = 'SUCCESSFUL'`
Progress % is capped at 100 visually; raised may exceed goal.
