# LendLoop — Agent Rules & Engineering Standards

All agents working on **LendLoop** MUST follow these rules without exception.

## 1. Skills & Token-Saving Workflow
1. **Check Skills Directory First:** Before starting any UI, architecture, or feature work, check `/Users/mohamedabdulla/Documents/01 Development/Snippets/agent-skills` for relevant skills (especially `nextlevelbuilder/ui-ux-pro-max-skill`, `Leonxlnx/taste-skill`, and `Graphify-Labs`).
2. **Run `graphify update`:** Always run `graphify update` after structural or file changes so the dependency/architecture graph stays current and agents do not waste tokens re-discovering the codebase.

## 2. Git Workflow Rules (STRICT)
1. **NEVER push directly to `main`.**
2. **Always work on a separate branch** per phase/task (e.g., `feature/phase-1-foundation`, `feature/phase-2-convex-backend`).
3. **NEVER merge into `main` directly** unless the user explicitly commands: *"merge to main"*.
4. **Never commit secrets or `.env.local`**. Keep `.env.example` up to date.

## 3. Architecture & Security Standards
- **Data Minimization:** Unauthenticated `listPublicTools` returns ONLY `{ _id, name, category }` for available tools. Never expose `email`, `clerkId`, or owner PII to public clients.
- **RBAC:** Enforced server-side in `convex/lib/rbac.ts`. `admin` is derived from Clerk `publicMetadata.role === "admin"` OR `ADMIN_EMAILS` Convex env allowlist (`syncUser` both promotes and demotes). Never trust client-supplied roles.
- **Loan State Machine:** Enforce `pending → approved | declined | cancelled` and `approved → returned`. Block self-borrowing, check `[startDate, endDate]` overlap on `approve`, and block deleting tools with active `approved` loans.
- **Async Webhooks:** Convex mutations cannot call `fetch()`. Schedule an `internalAction` via `ctx.scheduler.runAfter` with exponential backoff (up to 3x) and log every attempt/outcome to `automationLog`.
- **Cryptography:** Sign exact serialized JSON body with `HMAC-SHA256(N8N_WEBHOOK_SECRET)` in `X-LendLoop-Signature`. Verify with `crypto.timingSafeEqual` and a ±5 minute `timestamp` replay window. Use constant-time comparison for `CONVEX_HTTP_API_KEY` and reject empty/missing env vars.

## 4. UI & Anti-AI-Slop Standards
- **Palette:** Warm Daylight Light Mode — Linen canvas (`#FAF8F5`), Crisp White cards (`#FFFFFF`), Forest/Emerald primary (`#15803D`), Warm Amber accent (`#D97706`), Stone borders (`#E7E5E4`). Zero generic purple/blue neon gradients.
- **Components & Blocks:** Always use `shadcn/ui` components and **Shadcn blocks** (e.g., for admin/dashboard sidebars, tables, dialogs) — pick a theme and do **not** reinvent or build from scratch what already exists in `shadcn/ui`. Add subtle Aceternity/Magic UI card/spotlight accents only where appropriate.
- **Clean Code & Modularity:** Always write clean, modular code—split reusable components, extract shared helpers/hooks, and maintain clear abstractions rather than monolithic files.

## 5. Verification & Reporting
- Always run `npm run arch:guard` before every commit.
- Never claim a phase is complete without running its **Verification** commands after the final edit and observing them pass.
- Every agent must end its phase report with:
  1. **Files Created / Modified**
  2. **Verification Results** (exact commands + pass/fail output)
  3. **Graphify Status** (`graphify update` run)
  4. **Handoff Notes / Blockers** for the next phase

<!-- BEGIN:convex-agent-rules -->

## This is NOT the Convex you know

<!-- prettier-ignore -->
This version of Convex may differ from your training data: APIs, conventions and
recommended components may all have changed. Before writing any Convex code,
read `node_modules/convex/docs/what-to-use-when.md` first, then the relevant
guide in `node_modules/convex/docs/`. They match the installed version.

`node_modules/convex/docs/index.md` lists every page.

`npx convex dev` adds this block back if it's removed, so commit it with your
work.

<!-- To turn this off, run npx convex ai-files disable. -->
<!-- END:convex-agent-rules -->
