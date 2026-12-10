# LendLoop — Project Specification & Guardrails

## 1. Public Page (`/`)
- Accessible without authentication.
- Displays a compact hero, instant search, category filter pills, and a 3-column grid of neighborhood tools (`listPublicTools`).
- **Strict Zero-PII Guarantee:** Public queries must only return non-sensitive tool metadata (e.g. `name`, `category`, `condition`, `description`, `isAvailable`). Never expose owner emails, addresses, phone numbers, or internal user IDs to unauthenticated callers.

## 2. Authenticated Experience
- **Authentication:** Clerk (`UserButton`, Sign-In / Sign-Up) synced to Convex `users` table via `SyncUser` (`api.users.syncUser`).
- **Pages:**
  - `/`: Full tool catalog (`listTools`) with Trusted Lender badge and borrow actions.
  - `/tools/[id]`: Tool detail page with availability status, Trusted Lender badge, and `BorrowRequestForm` (`createRequest`).
  - `/my-tools`: Lender's tool inventory (`MyListings`, `ToolFormModal` for creating/editing/deleting tools).
  - `/requests`: Borrower & lender request management (`MyRequests`, `IncomingRequests`, `RequestCard`, and automation activity timeline).
  - `/admin`: Admin moderation panel (all loans, remove listing, `isTrustedLender` toggle).
- **Notifications:** In-app `NotificationBell` in the top navbar backed by Convex `notifications` table (`listMyNotifications`, `markAsRead`, `markAllAsRead`).

## 3. Roles & Rules
- **Roles:** `member` (default) and `admin` (enforced server-side in Convex).
- **Loan State Machine:**
  - `pending → approved | declined | cancelled`
  - `approved → returned`
- **Business Rules:**
  - Block self-borrowing (`borrowerId !== ownerId`).
  - Check `[startDate, endDate]` overlap on `approveRequest` to prevent double-booking.
  - Block deleting tools with active `approved` loans.
  - UI role checks (`role === "admin"`) are for navigation visibility only; all authorization is enforced server-side in Convex.

## 4. Automation with n8n
- **Async Webhooks:** Convex mutations schedule an `internalAction` via `ctx.scheduler.runAfter` with exponential backoff (up to 3x) and log every attempt/outcome to `automationLog`.
- **Cryptography:** Sign exact serialized JSON body with `HMAC-SHA256(N8N_WEBHOOK_SECRET)` in `X-LendLoop-Signature`. Verify with `crypto.timingSafeEqual` and a ±5 minute `timestamp` replay window.
- **HTTP Endpoints:** Use constant-time comparison for `CONVEX_HTTP_API_KEY` and reject empty/missing env vars.

## 5. Deliverables
- Next.js App Router frontend with Warm Daylight Light Mode (`#FAF8F5` linen canvas, `#FFFFFF` cards, `#15803D` forest/emerald primary, `#D97706` warm amber accent, `#E7E5E4` borders).
- Convex backend with schema, RBAC, loan state machine, notifications, and seed data.
- n8n workflow definitions and Docker Compose setup.
- Passing `npx tsc --noEmit`, `npm run build`, `npm run arch:guard`, and Playwright/unit test suites.
