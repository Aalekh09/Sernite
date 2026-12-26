# Sernite deployment guide

This setup keeps the React site, API, and MongoDB in hosted services. Your laptop is only needed to develop or run the one-time seed command; it does not host the live site or database.

## 1. Create an online MongoDB database

1. Create a MongoDB Atlas project and an M0 (free) or paid cluster.
2. In **Database Access**, create a database user with a strong, unique password. This is separate from your Atlas website login.
3. In **Network Access**, allow connections from your backend. Vercel serverless functions do not have a fixed outbound IP on the usual setup, so a common starter configuration is `0.0.0.0/0`. This allows network access from any IP; use a strong database password, least-privilege database user, and TLS. If you have static outbound IPs through your hosting plan, allow only those instead.
4. In **Connect → Drivers**, copy the application connection string. Replace the password placeholder, URL-encode special characters in the username/password, and use the intended database name, for example `sernite`.
5. Keep this URI private. Do not commit it or put it in a `VITE_*` variable; frontend variables are visible to website visitors.

Atlas is the durable online database. Do not use `mongodb://127.0.0.1:27017/...` for a deployed backend: that points to the backend machine, not your laptop or Atlas.

## 2. Deploy the API to Vercel

Create a Vercel project from the repository and set **Root Directory** to `sernite-backend`. Vercel detects the Express app exported from `src/server.js` and serves it as a function; `/api/*` routes keep their existing paths. In Vercel, the app exports without opening a local HTTP listener.

Set these Vercel **Environment Variables** for Production (and Preview if you use previews):

| Name | Value |
|---|---|
| `MONGO_URI` | The private Atlas connection string |
| `JWT_SECRET` | A unique, randomly generated secret of at least 32 characters |
| `CLIENT_URLS` | Exact frontend origin(s), comma-separated, e.g. `https://sernite.vercel.app,https://www.example.com` |

Redeploy after changing environment variables. Check `https://<your-api-domain>/api/health`; a successful response includes `{"status":"ok","database":"connected"}`.

## 3. Seed the admin and sample content

Run this once from a trusted machine with Node.js installed. In `sernite-backend`, set `MONGO_URI` to the Atlas URI and set `ADMIN_EMAIL` and a strong `ADMIN_PASSWORD` (at least 12 characters), then run:

```powershell
npm install
npm run seed
```

PowerShell example for the current session:

```powershell
$env:MONGO_URI = "mongodb+srv://<db-user>:<encoded-password>@<cluster>/sernite?retryWrites=true&w=majority"
$env:ADMIN_EMAIL = "admin@example.com"
$env:ADMIN_PASSWORD = "<a-unique-strong-password>"
npm run seed
```

The seed is safe to rerun: it creates one admin and inserts five each of sample careers, blog posts, image-backed projects, testimonials, and quote requests without replacing existing records. It does not create ordinary user accounts. The sample records are explicitly marked as demos; remove or replace them before presenting them as real vacancies, client work, endorsements, or leads. The project and article images use hosted URLs, not files on your laptop.

The seed command updates the configured admin password each time it runs. Do not set these admin credentials as frontend variables; they are needed only when running the seed.

## 4. Deploy the React site to Vercel

Create a second Vercel project from the same repository and set **Root Directory** to `sernite-frontend`. The frontend build command is `npm run build`; the output directory is `dist`. Its rewrite sends client-side routes (such as `/careers` and `/blog`) back to `index.html`, so refreshing those pages works.

Set this frontend Environment Variable for Production and any Preview environments that need the API:

| Name | Value |
|---|---|
| `VITE_API_URL` | `https://<your-api-domain>/api` |

Set the corresponding exact frontend URL in the API project's `CLIENT_URLS`, then redeploy both projects if you changed environment variables. For preview URLs, add each exact preview origin to `CLIENT_URLS` if browser calls are blocked.

## 5. Verify

- Open the API health URL and confirm the database is connected.
- Open the frontend and verify Careers, Articles, Projects, Testimonials, and quote requests load.
- Submit a test quote and check it appears in the admin dashboard; delete the demo request afterward.
- Sign in at `/login` as the configured admin and change or remove demo content before public launch.
- Keep backups enabled for important production data and use a paid database/hosting tier if the application's availability or recovery requirements exceed free-tier guarantees.

## Local development

Copy `sernite-backend/.env.example` to `sernite-backend/.env` and configure it. Start MongoDB locally or point `MONGO_URI` at Atlas, then run `npm run dev` in `sernite-backend`. In `sernite-frontend`, use the existing local `VITE_API_URL=http://localhost:5000/api` and run `npm run dev`.
