# Phase 1: Foundation, Docker & Theme Setup — Completed

**Branch:** `feature/phase-1-foundation`  
**Status:** Completed

## 1. Next.js App Router Scaffold & Dependencies
- Initialized Next.js `16.5.1` (App Router, TypeScript, Tailwind CSS v4, ESLint, `src/` directory, `@/*` import alias).
- Configured `next.config.ts` with `output: "standalone"` and `experimental.turbopackPluginRuntimeStrategy: "workerThreads"`.
- Installed core dependencies: `@clerk/nextjs`, `convex`, `@xyflow/react`, `lucide-react`, and initialized `shadcn/ui` (`components.json`, `src/lib/utils.ts`, `src/components/ui/button.tsx`).
- Pinned `eslint` to `^9` in `package.json` for clean compatibility with `eslint-config-next@16.5.1` (0 peer dependency warnings).

## 2. Clerk Core 3 & Convex Provider Setup
- Created `src/components/providers/convex-client-provider.tsx` wrapping `ConvexProviderWithClerk` (`convex/react-clerk`) with `useAuth` from `@clerk/nextjs`.
- Added `src/proxy.ts` (Next.js 16+ convention) using `clerkMiddleware()`.
- Updated `src/app/layout.tsx` with `ClerkProvider`, `ConvexClientProvider`, and header auth controls (`SignInButton`, `SignUpButton`, `UserButton`) using Clerk Core 3 `<Show when="signed-out">` and `<Show when="signed-in">` wrapped in `<Suspense>`.

## 3. Obsidian Theme & `/architecture` Visualizer
- Configured Obsidian Black (`#090C10`), Crisp Emerald (`#10B981`), and Warm Amber (`#F59E0B`) theme tokens in `src/app/layout.tsx` and `src/app/globals.css`.
- Built `src/app/architecture/page.tsx` using `@xyflow/react` to interactively visualize the end-to-end flow: **Next.js App Router** → **Convex (RBAC + Loan State Machine)** → **n8n (HMAC-SHA256 + Idempotent Overdue Reminders)**.

## 4. Docker & Environment Configuration
- `Dockerfile`: Multi-stage Node 22 Alpine standalone build accepting `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `NEXT_PUBLIC_CONVEX_URL` as `ARG`s.
- `docker-compose.yml` (production): Exposes `web` on `3000:3000` with `n8n` internal on `lendloop-net` (Convex hosted on Convex Cloud).
- `docker-compose.dev.yml` (local dev override): Exposes `n8n` (`5678:5678`) with `NODE_FUNCTION_ALLOW_BUILTIN=crypto` and `N8N_BLOCK_ENV_ACCESS_IN_NODE=false`.
- `.env.example`: Documents Clerk, Convex, `ADMIN_EMAILS`, `N8N_WEBHOOK_SECRET`, `CONVEX_HTTP_API_KEY`, and `NOTIFICATION_WEBHOOK_URL`.

## 5. Governance & Rules
- `CLAUDE.md` and `GEMINI.md` enforce branch workflow (`feature/phase-1-foundation`, never push/merge to `main`), `graphify update`, server-side RBAC, loan state machine invariants, HMAC-SHA256 webhook security, and Obsidian/Emerald/Amber UI standards.

## 6. Verification Results
- `npx tsc --noEmit`: PASS (exit 0)
- `npm run build`: PASS (exit 0, `/` and `/architecture` prerendered)
- `graphify update`: PASS (code graph updated)
