# Phase 2 Completed: Convex Backend, RBAC & Security Contracts

**Branch:** `feature/phase-2-convex-backend`  
**Status:** Complete & Verified

## 1. Files Created / Modified

- `convex/schema.ts` — Convex database schema defining `users`, `tools`, `borrowRequests`, and `automationLog` with single and compound indexes.
- `convex/auth.config.ts` — Clerk JWT issuer configuration (`CLERK_JWT_ISSUER_DOMAIN`, `applicationID: "convex"`).
- `convex/lib/env.ts` — Fail-fast Convex environment variable getters (`getAdminEmails`, `getN8nWebhookSecret`, `getConvexHttpApiKey`, `getN8nWebhookUrl`) with zero hardcoded defaults.
- `convex/lib/rbac.ts` — Server-side RBAC guards (`requireUser`, `requireAdmin`, `requireOwnerOrAdmin`).
- `convex/lib/hmac.ts` — Web Crypto `signWebhookPayload` (HMAC-SHA256 hex digest of exact serialized JSON) and `constantTimeEqual`.
- `convex/users.ts` — `syncUser` (promotes and demotes `admin` based on Clerk `publicMetadata.role === "admin"` or `ADMIN_EMAILS`), `toggleTrustedLender` (admin-only), and `getCurrentUser`.
- `convex/tools.ts` — `listPublicTools` (unauthenticated, returns only `{ _id, name, category }` for available tools), `listTools`, `listMyTools`, `getTool`, `createTool`, `updateTool`, `deleteTool` (owner/admin RBAC; blocks deletion if an active `approved` loan exists).
- `convex/requests.ts` — Loan state machine (`createRequest`, `approveRequest`, `declineRequest`, `cancelRequest`, `markReturned`), list queries (`listMyRequests`, `listIncomingRequests`, `listAllRequests`), `sendWebhookWithRetry` (HMAC-SHA256 signed, exponential backoff up to 3x), `recordAutomationLog`, and internal helpers (`listOverdueLoans`, `acknowledgeReminder`).
- `convex/http.ts` — HTTP endpoints with constant-time `Authorization: Bearer <CONVEX_HTTP_API_KEY>` verification: `GET /api/overdue-loans` and idempotent `POST /api/loans/reminder-ack`.
- `src/lib/env.ts` — Zod-validated `clientEnv` and `getServerEnv()` for Next.js/Clerk/Convex environment variables.
- `.env.example` — Updated with `N8N_WEBHOOK_URL` alongside `NOTIFICATION_WEBHOOK_URL`.

## 2. Schema Tables & Indexes

1. **`users`**
   - Stores synced Clerk user profiles (`clerkId`, `email`, `name`, `imageUrl`, `role`, `isTrustedLender`, `createdAt`, `updatedAt`).
   - Index: `by_clerkId` (`["clerkId"]`) for O(1) identity lookup in `requireUser` and `syncUser`.
2. **`tools`**
   - Stores lendable tools (`ownerId`, `name`, `description`, `category`, `condition`, `isAvailable`, `imageUrl`, `createdAt`, `updatedAt`).
   - Indexes: `by_ownerId` (`["ownerId"]`), `by_category` (`["category"]`), `by_isAvailable` (`["isAvailable"]`) for bounded, index-only catalog and owner queries.
3. **`borrowRequests`**
   - Tracks loan lifecycle (`toolId`, `requesterId`, `ownerId`, `status`, `startDate`, `endDate`, `notes`, `createdAt`, `updatedAt`).
   - Compound indexes:
     - `by_ownerId_status` (`["ownerId", "status"]`) — owner incoming requests filtered by status.
     - `by_requesterId_status` (`["requesterId", "status"]`) — borrower requests filtered by status.
     - `by_toolId_status` (`["toolId", "status"]`) — active `approved` loan overlap checks and delete guards.
     - `by_status_endDate` (`["status", "endDate"]`) — bounded overdue loan scans for `GET /api/overdue-loans`.
4. **`automationLog`**
   - Records outbound webhook attempts and inbound n8n reminder acknowledgements (`requestId`, `idempotencyKey`, `eventType`, `status`, `attempt`, `payload`, `error`, `createdAt`, `updatedAt`).
   - Indexes: `by_idempotencyKey` (`["idempotencyKey"]`) for idempotent `POST /api/loans/reminder-ack`, and `by_requestId` (`["requestId"]`) for per-loan audit trails.

## 3. End-to-End Technical Walkthrough

1. **Request Creation (`createRequest`)**: A signed-in borrower calls `createRequest`. `requireUser` resolves their `users` record via `by_clerkId`. Self-borrowing (`tool.ownerId === user._id`) is rejected. If the tool owner has `isTrustedLender === true` and no `[startDate, endDate]` overlap exists against `approved` requests (queried via `by_toolId_status`), the request can auto-approve; otherwise it is inserted with `status: "pending"`.
2. **Approval & Overlap Guard (`approveRequest`)**: The tool owner (or admin) calls `approveRequest`. `requireOwnerOrAdmin` verifies ownership, transitions `pending → approved`, and checks `by_toolId_status` for any existing `approved` request whose `[startDate, endDate]` overlaps.
3. **Async Webhook Scheduling (`ctx.scheduler.runAfter`)**: Because Convex mutations cannot call `fetch()`, `approveRequest` schedules `internal.requests.sendWebhookWithRetry` via `ctx.scheduler.runAfter(0, ...)`.
4. **HMAC-SHA256 Signing & Retries (`sendWebhookWithRetry`)**: The `internalAction` serializes the exact JSON payload, signs it with `signWebhookPayload(body, getN8nWebhookSecret())`, and sends it to `getN8nWebhookUrl()` with `X-LendLoop-Signature`. On failure, it retries with exponential backoff (up to 3 attempts).
5. **Audit Logging (`automationLog`)**: Every attempt and outcome (`pending`, `sent`, `failed`, `acknowledged`) is recorded in `automationLog` via `recordAutomationLog`.

## 4. Verification Results

- **`npx tsc --noEmit`**: PASS (exit 0, 0 errors)
- **`npm run build`**: PASS (exit 0, Next.js 16.5.1 Turbopack)
- **`graphify update`**: PASS (exit 0, 280 nodes, 371 edges, 18 communities)
