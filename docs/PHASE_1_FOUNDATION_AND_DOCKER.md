# Phase 1: Foundation, Docker & Theme Setup

**Branch:** `feature/phase-1-foundation`
**Depends on:** None
**Pre-flight:** Read `CLAUDE.md`, check `/Users/mohamedabdulla/Documents/01 Development/Snippets/agent-skills`, and run `graphify update`.

## Scope & Deliverables
1. **Next.js App Scaffold:**
   - Initialize Next.js (App Router, TypeScript, Tailwind CSS) in `/Users/mohamedabdulla/Documents/01 Development/Builds/NextJs/LendLoop`.
   - Configure `output: "standalone"` in `next.config.*`.
   - Install `shadcn/ui`, Clerk (`@clerk/nextjs`), and Convex (`convex`) dependencies.
2. **Docker & Self-Hosted Stack:**
   - `Dockerfile`: Multi-stage Node 22 Alpine build accepting `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `NEXT_PUBLIC_CONVEX_URL` as `ARG`s.
   - `docker-compose.yml`: Single Docker network running:
     - `web` (Next.js on `:3000`)
     - `convex` (self-hosted `ghcr.io/get-convex/convex-backend`)
     - `n8n` (pinned `n8nio/n8n` tag on `:5678`, with `NODE_FUNCTION_ALLOW_BUILTIN=crypto` and `N8N_BLOCK_ENV_ACCESS_IN_NODE=false`)
   - `.env.example`: Document Clerk, Convex, `ADMIN_EMAILS`, `N8N_WEBHOOK_SECRET`, `CONVEX_HTTP_API_KEY`, and `NOTIFICATION_WEBHOOK_URL`.
3. **Base Layout, Obsidian Theme & Architecture Visualizer:**
   - `src/app/layout.tsx`: `ClerkProvider` + `ConvexClientProvider` + Obsidian Black (`#090C10`), Emerald (`#10B981`), Warm Amber (`#F59E0B`) theme tokens.
   - `src/app/architecture/page.tsx`: Dedicated `/architecture` route (linked from the header) using `@xyflow/react` styled in Obsidian/Emerald/Amber to visualize the Next.js → Convex (RBAC + State Machine) → n8n (HMAC-SHA256 + Idempotent Overdue Reminders) flow for recruiters.

## Verification
- `npx tsc --noEmit`
- `npm run build`
- `docker compose config`
- Run `graphify update`

## Reporting Format
Report: (1) Files created/modified, (2) Exact command outputs for `tsc`, `build`, and `docker compose config`, (3) `graphify update` confirmation, (4) Any handoff notes for Phase 2.
