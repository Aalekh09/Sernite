# Sernite Backend (Node, Express, MongoDB)

## Setup
1. `npm install`
2. Copy `.env.example` to `.env` and fill it in (local MongoDB or a MongoDB Atlas URI)
3. Set `ADMIN_EMAIL` and an `ADMIN_PASSWORD` with at least 12 characters, then run `npm run seed` (creates the admin and idempotently inserts labeled sample content)
4. `npm run dev`

For MongoDB Atlas, Vercel deployment, environment variables, and the sample content policy, see [`../DEPLOYMENT.md`](../DEPLOYMENT.md).

## Endpoints (all under /api)
Send `Authorization: Bearer <token>` on protected routes.

| Method and path | Access |
|---|---|
| GET /health | Public; checks API and MongoDB connectivity |
| POST /auth/register, /auth/login, /auth/admin/login | Public |
| GET /auth/me | Logged in |
| GET /blogs, /projects, /testimonials, /careers (and /:id) | Public |
| POST, PUT /:id, DELETE /:id on the four above | Admin |
| POST /contacts, /inquiries, /applications | Public |
| GET, GET /:id, PATCH /:id (status), DELETE /:id on those three | Admin |
| GET /inquiries/mine | User |
| GET /admin/stats | Admin |
