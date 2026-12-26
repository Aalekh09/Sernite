# Sernite deployment guide

This setup keeps the React site, API, and MongoDB in hosted services. Your laptop is only needed to develop or run the one-time seed command; it does not host the live site or database.

## 1. Create an online MongoDB database

1. Create a MongoDB Atlas project and an M0 (free) or paid cluster.
2. In **Database Access**, create a database user with a strong, unique password. This is separate from your Atlas website login.
3. In **Network Access**, allow connections from your backend. Render's outbound IPs depend on your service/plan; if you do not have static outbound IPs to allowlist, a common starter configuration is `0.0.0.0/0`. This allows network access from any IP; use a strong database password, least-privilege database user, and TLS. If your plan provides static outbound IPs, allow only those instead.
4. In **Connect → Drivers**, copy the application connection string. Replace the password placeholder, URL-encode special characters in the username/password, and use the intended database name, for example `sernite`.
5. Keep this URI private. Do not commit it or put it in a `VITE_*` variable; frontend variables are visible to website visitors.

Atlas is the durable online database. Do not use `mongodb://127.0.0.1:27017/...` for a deployed backend: that points to the backend machine, not your laptop or Atlas.

## 2. Deploy the API to Render

The repository includes a Render Blueprint at `render.yaml`. From the repository root, validate it with the Render CLI:

```powershell
winget install render.cli
render login
render blueprints validate render.yaml
git add render.yaml DEPLOYMENT.md
git commit -m "Configure Render backend deployment"
git push
```

Push the Blueprint to GitHub, then in the Render Dashboard choose **New → Blueprint**, select this repository, and create the `sernite-backend` service. Render uses `sernite-backend` as the service root, runs `npm ci` and `npm start`, and checks `/api/health`.

Provide these service environment variables when prompted:

| Name | Value |
|---|---|
| `MONGO_URI` | The private Atlas connection string |
| `JWT_SECRET` | Generated automatically by the Blueprint |
| `CLIENT_URLS` | Exact frontend origin(s), comma-separated. Deploy the Vercel project first to know its URL, or use a temporary origin and replace it after the frontend deploys. |
| `NODE_VERSION` | Pinned by the Blueprint to Node `24.24.0` for a stable LTS runtime. |

After the first deploy, copy the Render service URL, such as `https://sernite-backend.onrender.com`. Check `https://<your-render-domain>/api/health`; a successful response includes `{"status":"ok","database":"connected"}`.

To trigger a later deploy from the CLI, list services, copy the service ID, and run:

```powershell
render services --output text
render deploys create <service-id> --wait
```

## 3. Seed the admin and sample content

Run this once from a trusted machine with Node.js installed. In `sernite-backend`, set `MONGO_URI` to the Atlas URI and set `ADMIN_EMAIL` and a strong `ADMIN_PASSWORD` (at least 8 characters; 12 or more is recommended), then run:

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

Run these commands from the repository root. The Vercel project root must be `sernite-frontend`; when prompted by `vercel link`, link to a project with that root directory. The build command is `npm run build`, the output directory is `dist`, and the existing rewrite supports refreshes on client-side routes.

```powershell
npx vercel@latest login
Set-Location .\sernite-frontend
npx vercel@latest link
npx vercel@latest env add VITE_API_URL production
npx vercel@latest env add VITE_API_URL preview
npx vercel@latest --prod
```

When prompted for `VITE_API_URL`, enter `https://<your-render-domain>/api` using the Render URL from the previous step. Vercel prompts for the variable value in the terminal.

| Name | Value |
|---|---|
| `VITE_API_URL` | `https://<your-render-domain>/api` |

After deploying, copy the frontend's exact `https://...vercel.app` origin. In the Render Dashboard, set `CLIENT_URLS` to that origin (plus any custom domain origins, comma-separated) and redeploy the backend. Add the exact Vercel preview origin too if you want preview deployments to call the API.

## 5. Verify

- Open the API health URL and confirm the database is connected.
- Open the frontend and verify Careers, Articles, Projects, Testimonials, and quote requests load.
- Submit a test quote and check it appears in the admin dashboard; delete the demo request afterward.
- Sign in at `/login` as the configured admin and change or remove demo content before public launch.
- Keep backups enabled for important production data and use a paid database/hosting tier if the application's availability or recovery requirements exceed free-tier guarantees.

## Local development

Copy `sernite-backend/.env.example` to `sernite-backend/.env` and configure it. Start MongoDB locally or point `MONGO_URI` at Atlas, then run `npm run dev` in `sernite-backend`. In `sernite-frontend`, use the existing local `VITE_API_URL=http://localhost:5000/api` and run `npm run dev`.

If Node reports `querySrv ECONNREFUSED` for an Atlas `mongodb+srv` URI, the machine's Node DNS resolver cannot resolve the SRV record. Use Atlas's standard TLS replica-set URI locally, or correct the machine's DNS resolver. This is separate from Render's hosted connection; keep the Atlas-provided URI in Render's `MONGO_URI`.
