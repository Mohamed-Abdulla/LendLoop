# Phase 4: Frontend Features & UI

**Branch:** `feature/phase-4-frontend`
**Depends on:** Phase 1 & Phase 2
**Pre-flight:** Read `CLAUDE.md`, load UI skills from `/Users/mohamedabdulla/Documents/01 Development/Snippets/agent-skills` (`ui-ux-pro-max-skill`, `taste-skill`), and run `graphify update`.

## Design System: Warm Daylight (Neighborhood-Friendly)
- **Color Palette (Light Mode):**
  - Canvas: `#FAF8F5` (warm linen)
  - Card Surface: `#FFFFFF` (crisp white)
  - Primary: `#15803D` (forest / emerald green)
  - Accent: `#D97706` (warm amber)
  - Borders: `#E7E5E4` (soft stone)
- **Typography & Shape:**
  - Friendly geometric sans: `Plus Jakarta Sans` / `Inter`
  - Card corners: `rounded-xl` with `1px solid #E7E5E4` borders and subtle elevation.
- **Navigation:**
  - Clean Top Navbar: `Browse Tools`, `My Tools`, `Requests`, plus `Admin` (rendered only when `role === "admin"`), and Clerk `UserButton`.

## Pages & Routes (`src/app/`)
- `/` (`page.tsx`): Compact hero, search bar, category filter pills, and a 3-column tool grid. Uses Convex `preloadQuery` for initial SSR of `listPublicTools` (strictly zero PII) + `usePreloadedQuery` in the client board.
- `/tools/[id]`: Tool detail page with availability status, Trusted Lender badge, and `BorrowRequestDialog`.
- `/my-tools`: Lender's tool inventory (`MyListings`, `ToolForm` for creating/editing listings).
- `/requests`: Borrower & lender request management (`MyRequests`, `IncomingRequests`, `ActivityTimeline` showing *"Reminder sent..."* from `automationLog`).
- `/admin`: Admin moderation panel (`AdminPanel` for all loans, removing listings, and `isTrustedLender` toggle).

## Security & RBAC
- **Server-side RBAC in Convex:** All admin and ownership checks are enforced in Convex queries/mutations; UI role checks (`role === "admin"`) are for navigation visibility only.
- **No Secret Leakage:** Public queries (`listPublicTools`) return zero PII; no internal secrets or webhook tokens exposed to client bundles.
- **Safe Client Rendering:** All user-supplied text rendered safely via React JSX (no `dangerouslySetInnerHTML`).

## Verification
- `npx tsc --noEmit`
- `npm run build`
- Run `graphify update`
