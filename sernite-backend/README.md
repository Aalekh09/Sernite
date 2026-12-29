# Sernite Backend (Node, Express, MongoDB)

## Setup
1. `npm install`
2. Copy `.env.example` to `.env` and fill it in (local MongoDB or a MongoDB Atlas URI)
3. Set `ADMIN_EMAIL` and an `ADMIN_PASSWORD` with at least 8 characters, then run `npm run seed` (creates the admin and idempotently inserts labeled sample content)
4. `npm run dev`

For production URLs, MongoDB Atlas setup, Render/Vercel configuration, environment variables and the sample content policy, see the [project README](../README.md#deployment-configuration).

## API endpoints

All routes are under `/api`. Protected routes require `Authorization: Bearer <token>`.

| Method and path | Access |
|---|---|
| `GET /health` | Public; API health check after MongoDB connects |
| `POST /auth/register`, `POST /auth/login`, `POST /auth/admin/login` | Public |
| `POST /auth/password-reset`, `POST /auth/password-reset/:token` | Public; reset links require configured SMTP |
| `GET /auth/me` | Signed-in user or admin |
| `GET /blogs`, `/projects`, `/testimonials`, `/careers` (and `GET /:id`) | Public |
| `GET /search?q=...&limit=...` | Public; searches published articles and projects, up to 12 of each |
| `POST /blogs`, `/projects`, `/testimonials`, `/careers`; `PUT /:id`; `DELETE /:id` | Admin |
| `POST /contacts`, `/inquiries`, `/meeting-requests` | Public; optional user token |
| `POST /applications` | Signed-in user |
| `GET /contacts`, `/inquiries`, `/applications`, `/meeting-requests` and `GET /:id` | Admin |
| `PATCH /:id` (status), `DELETE /:id` on contacts, inquiries, applications and meeting requests | Admin |
| `GET /inquiries/mine` | User; only their own quote requests |
| `GET /applications/mine` | User; only their own applications, with the career title, location and type |
| `GET /meeting-requests/mine` | User; only their own consultation requests |
| `GET /admin/stats` | Admin |

Career applications require a valid user token, are linked to that account, and appear in `/applications/mine`.
Quote requests submitted while signed in are linked to that account. Admins can update their status, assigned contact, next step, milestones and HTTPS shared-resource links; client-visible updates are recorded in the request history.
Consultation requests store a preferred local date, time and timezone. They are requests only, not confirmed calendar reservations; admins update the status after coordinating with the submitter.
Public career listings hide demo roles and support `page`, `limit`, and title search through `q`.

Admin list endpoints accept `page`, `limit` (maximum 100), `q`, and `status` query parameters and return `{ items, total, page, limit, pages }`. Requests without those parameters keep the existing array response. Project content now has an explicit `published` flag; existing records without the field remain public until an admin changes their visibility.
The public global search requires at least two characters and matches every query term across published article and project fields. It returns concise results; the frontend also searches its service, industry, and illustrative case-study catalogs.
Projects may include optional case-study fields (`challenge`, `role`, `approach`, and `outcome`). The public detail page is available only when all four fields are present on a published project. Publish outcome claims only after verification. Testimonials support drafts; older records without a `published` field remain visible.
