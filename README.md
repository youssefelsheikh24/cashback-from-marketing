# CashBack — Project Inquiry Form + Lead CRM

A premium, cinematic client-inquiry experience for **CashBack** (creative / advertising agency),
plus an authenticated admin CRM with realtime notifications and email alerts.

**Stack:** Next.js 14 (App Router) · TypeScript · Prisma + SQLite · Tailwind CSS ·
framer-motion · JWT auth (jose) + bcrypt · nodemailer · Server-Sent Events (realtime).

Identity: **Black + White + Gold**, glassmorphism, luxury/minimal.

---

## Quick start

```bash
npm install          # installs deps + generates Prisma client
npm run db:push      # creates the SQLite database (prisma/dev.db)
npm run db:seed      # creates the admin login from .env
npm run dev          # http://localhost:3000
```

- **Public inquiry form:** http://localhost:3000
- **Admin CRM:** http://localhost:3000/admin  (redirects to `/admin/login` if signed out)

### Default admin login (change before production)
Set in `.env`, then re-run `npm run db:seed`:

- Email: `admin@cashback.agency`
- Password: `CashBack2026!`

---

## Environment (`.env`)

Copy `.env.example` → `.env`. Key variables:

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | SQLite path (swap for Postgres/MySQL in production). |
| `JWT_SECRET` | Signs admin session cookies. **Use a long random string in prod.** |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` / `ADMIN_NAME` | Seed admin account. |
| `ADMIN_NOTIFICATION_EMAIL` | Where new-lead emails are sent. |
| `SMTP_HOST/PORT/USER/PASS/FROM` | Email delivery. **Leave blank for dev mode.** |
| `NEXT_PUBLIC_APP_URL` | Base URL used for the "View Lead" links in emails. |

### Email — real vs dev mode
- **SMTP not configured** (blank `SMTP_*`): the app does **not** pretend to send.
  It logs the full notification to the server console and reports `emailSent: false`.
- **SMTP configured** (Resend / SendGrid / Mailgun / Gmail SMTP …): a styled
  black-gold HTML email is sent to `ADMIN_NOTIFICATION_EMAIL` with a **View Lead** CTA.

No secrets ever reach the browser — email/DB/JWT config is server-only.

---

## What happens on submit

1. Data is **validated + sanitized on the server** (`zod`, `src/lib/validations.ts`).
2. A `Lead` is persisted (status `New`).
3. An admin `Notification` is created.
4. A realtime **SSE** event is broadcast to every open admin dashboard.
5. The admin **email** notification is dispatched (best-effort; never blocks the client).

If the request fails, the user's entered data is preserved and a clear error is shown.
The submit button is disabled while sending to prevent duplicate submissions.

---

## Architecture

```
src/
  app/
    page.tsx                     # Public multi-step inquiry form (landing)
    admin/login/page.tsx         # Admin sign-in
    admin/page.tsx               # Authenticated CRM dashboard
    api/
      inquiry/route.ts           # POST public lead submission
      auth/{login,logout,me}     # Session auth
      leads/route.ts             # GET list + stats (search/filter/sort)
      leads/[id]/route.ts        # GET detail · PATCH status · DELETE
      notifications/route.ts     # GET list + unread · PATCH mark read
      notifications/sse/route.ts # Realtime event stream (auth-gated)
  components/form/*              # Multi-step form, steps, success screen
  components/admin/*             # Header, stats, table, detail modal, notifications
  lib/                          # db, auth, sse, email, validations, constants, utils
  middleware.ts                 # Edge guard for /admin (defence-in-depth)
```

## Security
- `/admin/*` guarded by edge middleware **and** every admin API re-checks the session.
- Sessions are signed JWTs in an `httpOnly`, `sameSite=lax` cookie (`secure` in prod).
- Passwords hashed with bcrypt (cost 12). Login errors are uniform (no user enumeration).
- The public form endpoint is the only unauthenticated write, and it is fully validated.

## Lead statuses
`New` → `Contacted` → `In Discussion` → `Proposal Sent` → `Won` / `Lost`

## Production notes
- **Database:** SQLite is great for a single instance. For serverless/multi-instance,
  point `DATABASE_URL` at Postgres and change the Prisma `datasource` provider.
- **Realtime:** SSE uses an in-process event emitter — perfect for a single Node server
  (VPS, Render, Railway, Fly, a long-running container). On multi-instance serverless,
  back it with Redis pub/sub or a hosted realtime service; the dashboard also refetches,
  so leads are never lost even if a realtime push is missed.
- Run `npm run build && npm start` for production.
