# API

NestJS + Fastify. Base: `/api/v1`. Swagger: `/api/docs`.

## Conventions

- Auth: httpOnly cookies (`dbc_access_token`, `dbc_refresh_token`). Bearer token also accepted.
- Public endpoints marked `@Public()`; everything else requires JWT.
- Roles via `@Roles(...)` + `RolesGuard`.
- Validation: Zod pipes (`@dbc/validation`).
- Responses: `{ success, data }` / `{ success:false, message, code, details? }`.

## Endpoints

### Auth — `/auth`
`POST /login` · `POST /refresh` · `POST /logout` · `POST /forgot-password` · `POST /reset-password` · `GET /me` · `POST /change-password`

### Content
- `/stories` — public list (`?page&pageSize&search&categoryId&featured`) + `GET /stories/by-slug/:slug`; admin: `/stories/admin/all`, CRUD `POST/PATCH/DELETE /stories/:id`, `POST /:id/duplicate`, categories/tags under `/stories/admin/*`
- `/news` — same pattern + `/news/admin/categories`
- `/programs` — public list/by-slug; admin `GET/POST/PATCH/DELETE /programs[/:id]`, `/programs/admin/all`
- `/communities` — public list; admin CRUD
- `/partners` — public list; admin CRUD
- `/impact-metrics` — public active list; admin CRUD under `/impact-metrics` + `/admin/all`

### Fundraising
- `GET /donations` + `GET /donations/:id` — admin (FINANCE/ADMIN/SUPER_ADMIN), read-only records. There is no online payment: donors give by mobile money or bank transfer using the details on `/donate`.
- `/campaigns` — public list/by-slug; admin CRUD + `POST /:id/status`, `POST /:id/updates`, `DELETE /updates/:updateId`
- `POST /pledges` — public pledge form (throttled); `GET /pledges` + `PATCH /pledges/:id` (status, admin notes) for FINANCE/ADMIN/SUPER_ADMIN; `DELETE /pledges/:id` for ADMIN/SUPER_ADMIN
- `/reports/donations/summary` + `/reports/donations/timeseries?days=` — finance reports

### Platform
- `/settings/public` — public site settings; `/settings` GET/PUT (admin)
- `/media` — list/folders/update/delete (auth)
- `/contact` POST (public, throttled) + `GET /contact/messages`, `PATCH /messages/:id/read` (admin)
- `/newsletter/subscribe`, `/newsletter/unsubscribe` (public)
- `/users` CRUD (admin), `/audit-logs` (admin), `/health`

## Roles

SUPER_ADMIN (all) · ADMIN (most) · EDITOR (content) · FINANCE (donations/reports) · AUTHOR (own stories/news) · VIEWER (read-only)
