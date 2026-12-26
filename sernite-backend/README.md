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
| `GET /auth/me` | Signed-in user or admin |
| `GET /blogs`, `/projects`, `/testimonials`, `/careers` (and `GET /:id`) | Public |
| `POST /blogs`, `/projects`, `/testimonials`, `/careers`; `PUT /:id`; `DELETE /:id` | Admin |
| `POST /contacts`, `/inquiries`, `/applications` | Public; optional user token |
| `GET /contacts`, `/inquiries`, `/applications` and `GET /:id` | Admin |
| `PATCH /:id` (status), `DELETE /:id` on contacts, inquiries and applications | Admin |
| `GET /inquiries/mine` | User; only their own quote requests |
| `GET /applications/mine` | User; only their own applications, with the career title, location and type |
| `GET /admin/stats` | Admin |

Career applications submitted with a valid user token are linked to that account and appear in `/applications/mine`. Applications submitted anonymously are still available to admins, but are not attached to a user's dashboard.
