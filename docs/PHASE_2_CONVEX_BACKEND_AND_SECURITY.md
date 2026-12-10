# Phase 2: Convex Backend, RBAC & Security Contracts

**Branch:** `feature/phase-2-convex-backend`
**Depends on:** Phase 1
**Pre-flight:** Read `CLAUDE.md`, check `/Users/mohamedabdulla/Documents/01 Development/Snippets/agent-skills`, and run `graphify update`.

## Scope & Deliverables
1. **Schema & Indexes (`convex/schema.ts`):**
   - Tables: `users`, `tools`, `borrowRequests`, `automationLog`.
   - Single & compound indexes (Convex's equivalent to partitioning for bounded, index-only scans):
     - `users`: `by_clerkId`
     - `tools`: `by_ownerId`, `by_category`, `by_isAvailable`
     - `borrowRequests`: `by_ownerId_status`, `by_requesterId_status`, `by_toolId_status`, `by_status_endDate` (for overdue loan queries)
     - `automationLog`: `by_idempotencyKey`, `by_requestId`
   - Use `.withIndex()` and cursor pagination (`paginationOptsValidator`) on list queries; avoid full-table `.filter()` scans.
2. **Auth & RBAC (`convex/auth.config.ts`, `convex/lib/rbac.ts`, `convex/users.ts`):**
   - `requireUser`, `requireAdmin`, and ownership guards.
   - `syncUser`: Promotes AND demotes `admin` based on live Clerk `publicMetadata.role === "admin"` or `ADMIN_EMAILS` Convex env var.
   - `isTrustedLender`: Admin-togglable flag used in `ToolCatalog` / request prioritization.
3. **Tools (`convex/tools.ts`):**
   - `listPublicTools`: Unauthenticated query returning **only** `{ _id, name, category }` for available tools (zero PII).
   - Authenticated CRUD (owner-only edit/delete; block delete if tool has an active `approved` loan; admin can remove any listing).
4. **Requests & Async Webhooks (`convex/requests.ts`, `convex/lib/hmac.ts`):**
   - State machine: `pending → approved | declined | cancelled`, `approved → returned`.
   - Block self-borrowing (`tool.ownerId === user._id`).
   - Check `[startDate, endDate]` overlap against existing `approved` requests inside `approve`.
   - Schedule `internalAction` via `ctx.scheduler.runAfter` with exponential backoff (up to 3x) and log every attempt/outcome to `automationLog`.
   - Sign exact serialized JSON body with `HMAC-SHA256(N8N_WEBHOOK_SECRET)` in `X-LendLoop-Signature`.
5. **Environment Validation (Zod, Zero Hardcoded Defaults):**
   - Add `zod` and create `src/lib/env.ts` to validate all required Next.js/Clerk/Convex environment variables at startup/build (no hardcoded fallback defaults in code).
   - Validate required Convex environment variables (`ADMIN_EMAILS`, `N8N_WEBHOOK_SECRET`, `CONVEX_HTTP_API_KEY`, `N8N_WEBHOOK_URL`) explicitly in Convex helpers (fail fast if missing).
6. **HTTP Endpoints (`convex/http.ts`):**
   - Constant-time `Authorization: Bearer <CONVEX_HTTP_API_KEY>` check (reject empty/missing env var).
   - `GET /api/overdue-loans` and idempotent `POST /api/loans/reminder-ack`.

## Verification
- `npx tsc --noEmit`
- `npx convex dev --once` (or typecheck/push against self-hosted Convex)
- Run `graphify update`

## Reporting Format
Report: (1) Files created/modified, (2) Exact command outputs, (3) `graphify update` confirmation, (4) Handoff notes (payload shapes & HTTP routes) for Phase 3 & Phase 4.
