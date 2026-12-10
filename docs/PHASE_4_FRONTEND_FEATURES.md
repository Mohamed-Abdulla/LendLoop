# Phase 4: Frontend Features & UI

**Branch:** `feature/phase-4-frontend`
**Depends on:** Phase 1 & Phase 2
**Pre-flight:** Read `CLAUDE.md`, load UI skills from `/Users/mohamedabdulla/Documents/01 Development/Snippets/agent-skills` (`ui-ux-pro-max-skill`, `taste-skill`), and run `graphify update`.

## Scope & Deliverables
1. **Feature Modules (`src/features/`):**
   - `auth/`: `UserSync`, `AuthHeader`, `useCurrentUserRole`.
   - `tools/`: `PublicToolBoard` (name + category only), `ToolCatalog` (with Trusted Lender badge), `MyListings`, `ToolForm`.
   - `requests/`: `BorrowRequestDialog`, `MyRequests`, `IncomingRequests`, `ActivityTimeline` (shows *"Reminder sent..."* from `automationLog`).
   - `admin/`: `AdminPanel` (all loans, remove listing, `isTrustedLender` toggle).
2. **Pages & Data Fetching (`src/app/`):**
   - `page.tsx`: Server Component using Convex `preloadQuery` for initial SSR of `listPublicTools` (strictly zero PII) + `usePreloadedQuery` in `PublicToolBoard`.
   - `dashboard/page.tsx`: Server Component + Convex `useQuery`/`useMutation` for real-time reactive updates (no TanStack Query or Zustand needed; tabs/filters use URL search params + local React state).
3. **Design & UX:**
   - Obsidian Black (`#090C10`), Emerald (`#10B981`), Warm Amber (`#F59E0B`), `shadcn/ui` primitives + subtle card/spotlight accents.

## Verification
- `npx tsc --noEmit`
- `npm run build`
- Run `graphify update`

## Reporting Format
Report: (1) Files created/modified, (2) Exact `tsc` and `build` outputs, (3) `graphify update` confirmation, (4) Handoff notes for Phase 5.
