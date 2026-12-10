# LendLoop

LendLoop is a Next.js + Convex + Clerk application with n8n workflow automation for loan requests, notifications, and overdue reminders.

---

## 1. Project Setup Guide

### Prerequisites

- **Node.js** (v20+ recommended) and **npm**
- **Docker** and **Docker Compose** (for running n8n locally)
- **Clerk** account (for authentication)
- **Convex** account (for backend database, HTTP actions, and scheduled jobs)

### Clone & Install

```bash
git clone <repository-url>
cd LendLoop
npm install
```

### Environment Variables

1. Copy the example environment file:

   ```bash
   cp .env.example .env.local
   ```

2. Fill in the variables in `.env.local`:

   - **Clerk Authentication**
     - `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
     - `CLERK_SECRET_KEY`
     - `CLERK_JWT_ISSUER_DOMAIN` (your Clerk Frontend API / Issuer URL, e.g. `https://your-clerk-domain.clerk.accounts.dev`)
   - **Convex Backend**
     - `NEXT_PUBLIC_CONVEX_URL`
     - `CONVEX_SITE_URL`
   - **RBAC Admin Allowlist**
     - `ADMIN_EMAILS` (comma-separated list of admin email addresses)
   - **n8n Webhook & HTTP API Security**
     - `N8N_WEBHOOK_SECRET` (32-byte hex secret used to sign/verify `X-LendLoop-Signature`)
     - `CONVEX_HTTP_API_KEY` (32-byte hex API key for Bearer auth on Convex HTTP endpoints)
     - `N8N_WEBHOOK_URL` (publicly reachable n8n webhook URL — see [Public Tunnel for n8n](#3-public-tunnel-for-n8n))
     - `NOTIFICATION_WEBHOOK_URL` (optional downstream notification webhook URL)

### Clerk & Convex Setup

1. Initialize and link your Convex deployment:

   ```bash
   npx convex dev
   ```

2. Configure the same backend secrets in your Convex deployment (via the Convex Dashboard or `npx convex env set`):
   - `CLERK_JWT_ISSUER_DOMAIN`
   - `ADMIN_EMAILS`
   - `N8N_WEBHOOK_SECRET`
   - `CONVEX_HTTP_API_KEY`
   - `N8N_WEBHOOK_URL`

   Example:

   ```bash
   npx convex env set ADMIN_EMAILS "admin@example.com"
   ```

---

## 2. Run Guide

Run the following services in separate terminals during local development:

### Next.js Dev Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Convex Dev Server

```bash
npx convex dev
```

### Docker n8n (`:5678`)

Start n8n with port `5678` exposed using `docker-compose.dev.yml`:

```bash
docker compose -f docker-compose.yml -f docker-compose.dev.yml up -d n8n
```

Open [http://localhost:5678](http://localhost:5678) to access the n8n UI and import the workflow JSON files from `n8n/workflows/`.

---

## 3. Public Tunnel for n8n

Because Convex runs in the cloud, it cannot reach `http://localhost:5678` or internal Docker hostnames directly. **n8n must be publicly accessible** so Convex can push signed webhooks to it.

1. Start a public tunnel to your local n8n instance on port `5678`:

   ```bash
   npx localtunnel --port 5678
   ```

2. Copy the generated `https://*.loca.lt` URL and set `N8N_WEBHOOK_URL` (both in `.env.local` and in your Convex environment variables) to the tunnel URL plus the webhook path:

   ```bash
   N8N_WEBHOOK_URL=https://<your-subdomain>.loca.lt/webhook/lendloop-events
   ```

   > **Note:** If you restart `localtunnel` and receive a new subdomain, update `N8N_WEBHOOK_URL` in Convex (`npx convex env set N8N_WEBHOOK_URL ...`) accordingly.


---

## 4. Architecture

- **Frontend (`src/app/`, `src/components/`, `src/constants/`):** Next.js App Router with Warm Daylight Light Mode (`#FAF8F5` linen canvas, `#FFFFFF` cards, `#15803D` primary, `#D97706` accent, `#E7E5E4` borders), Clerk authentication, and real-time Convex queries/mutations.
- **Backend (`convex/`):** Convex database, server-side RBAC (`requireUser`, `requireAdmin`), loan state machine (`pending → approved | declined | cancelled`, `approved → returned`), in-app `notifications`, and scheduled `internalAction` webhook dispatchers.
- **Automation (`n8n/`):** Self-hosted n8n workflows triggered by signed Convex webhooks for loan notifications and overdue reminders, reporting back via authenticated Convex HTTP endpoints.

---

## 5. Security & Data-Minimization Decisions

- **Zero-PII Public Catalog:** `listPublicTools` returns only non-sensitive tool metadata (name, category, condition, description, availability). Owner emails, addresses, and internal IDs are never exposed to unauthenticated callers.
- **Server-Side RBAC:** All role (`admin` vs `member`) and ownership checks are enforced inside Convex queries and mutations. Client-side role checks are used solely for UI navigation visibility.
- **Signed Webhooks & Replay Protection:** Outbound Convex-to-n8n webhooks are signed with `HMAC-SHA256(N8N_WEBHOOK_SECRET)` in `X-LendLoop-Signature` and verified using `crypto.timingSafeEqual` with a ±5 minute timestamp replay window.
- **Constant-Time API Key Verification:** Inbound n8n-to-Convex HTTP actions verify `CONVEX_HTTP_API_KEY` using constant-time comparison and reject empty or missing environment variables.

---

## 6. Running in Production

1. **Deploy Convex:**
   ```bash
   npx convex deploy
   ```
   Ensure all production environment variables (`CLERK_JWT_ISSUER_DOMAIN`, `ADMIN_EMAILS`, `N8N_WEBHOOK_SECRET`, `CONVEX_HTTP_API_KEY`, `N8N_WEBHOOK_URL`) are set in the Convex production deployment.
2. **Deploy Next.js:**
   Build and run the production bundle (e.g., on Vercel or Node):
   ```bash
   npm run build
   npm start
   ```
3. **Run n8n:**
   Deploy n8n behind HTTPS using `docker-compose.yml` with a reverse proxy, and configure `N8N_WEBHOOK_URL` to point to the public HTTPS webhook endpoint.

## 7. API & Notification Testing

Run the integration test script to verify Convex HTTP endpoints (`/api/overdue-loans`), HMAC-signed n8n webhooks, and Telegram Bot delivery:

```bash
./scripts/test-notifications.sh
```

### Telegram Environment Variables
- `TELEGRAM_BOT_TOKEN`: Telegram Bot API token for workflow & overdue reminder alerts.
- `TELEGRAM_CHAT_ID`: Target Telegram chat or channel ID.

Exported n8n workflows are located in `n8n/workflows/`:
- `request-notification.json` — verifies HMAC-SHA256 signatures and sends Telegram notifications for borrow request lifecycle events.
- `overdue-reminders.json` — scheduled daily check that fetches overdue loans, sends Telegram reminders, and calls `/api/loans/reminder-ack` idempotently.
- `error-handler.json` — catches and logs failed workflow executions.

### Production Docker Stack (Kong + Caddy + Internal Services)

To keep the repository clean and production-ready, `docker-compose.yml` exposes **only** `kong` on port `8000` (with `web:3000` and `n8n:5678` isolated on the internal `lendloop-net` bridge network) and includes `Caddyfile` for automatic HTTPS/TLS termination in production:

- `kong/kong.yml`: DB-less declarative gateway routing `/` → `web:3000` and `/webhook` → `n8n:5678`, with rate limiting and security headers.
- `Caddyfile`: Reverse proxy in front of `kong:8000` for automatic TLS (`{$LENDLOOP_DOMAIN}`).

Start the production stack:

```bash
docker compose up -d --build
```

Stop and clean up:

```bash
docker compose down
```
