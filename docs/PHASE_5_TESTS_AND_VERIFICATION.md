# Phase 5: Security Tests, E2E Verification & Documentation

**Branch:** `feature/phase-5-tests-and-docs`
**Depends on:** Phases 1–4
**Pre-flight:** Read `CLAUDE.md` and run `graphify update`.

## Scope & Deliverables
1. **Automated Security & Logic Tests (`tests/security.test.ts`):**
   - Run with `node --experimental-strip-types --test tests/*.test.ts` importing **real** `convex/lib/*.ts` modules.
   - Cover: HMAC signing/verification, `timingSafeEqual`, ±5 min replay rejection, RBAC guards, loan state transitions, date-overlap double-booking rejection, and idempotent `reminder-ack`.
2. **Documentation (`README.md`):**
   - Setup instructions (`docker compose up --build`), architecture diagram, security & privacy notes (healthcare context), and Convex env setup (`npx convex env set`).

## Verification
- `npx tsc --noEmit`
- `npm run build`
- `node --experimental-strip-types --test tests/*.test.ts`
- `docker compose config`
- Manual E2E: `docker compose up --build`, verify public `/` (no PII), `user` vs `admin` RBAC, signed n8n webhook, and daily overdue reminder write-back.
- Run `graphify update`

## Reporting Format
Report: (1) Files created/modified, (2) Full test & build outputs, (3) E2E checklist results, (4) `graphify update` confirmation.
