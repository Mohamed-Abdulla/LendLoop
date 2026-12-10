# Phase 3: n8n Workflows & Reliability

**Branch:** `feature/phase-3-n8n-workflows`
**Depends on:** Phase 2 (HTTP & webhook payload contracts)
**Pre-flight:** Read `CLAUDE.md` and run `graphify update`.

## Scope & Deliverables
1. **`n8n/workflows/request-notification.json`:**
   - Webhook Trigger → Code node verifying `X-LendLoop-Signature` against raw request body using `crypto.timingSafeEqual` + ±5 minute `timestamp` replay window (respond `401` on mismatch/stale).
   - Format minimal notification → Structured log output + optional `NOTIFICATION_WEBHOOK_URL` HTTP node with retry-on-fail.
2. **`n8n/workflows/overdue-reminders.json`:**
   - Daily Schedule Trigger → `GET /api/overdue-loans` (Bearer auth, retry-on-fail) → Split In Batches → Send/log reminder → `POST /api/loans/reminder-ack` with deterministic `idempotencyKey` (`${requestId}-${YYYY-MM-DD}`).
3. **`n8n/workflows/error-handler.json`:**
   - Error Trigger node capturing workflow name, execution ID, and sanitized error message (strip `Authorization`, `X-LendLoop-Signature`, cookies, and query params).

## Verification
- Validate JSON syntax of all `n8n/workflows/*.json` files.
- Import workflows into local Docker `n8n` (`:5678`) and test signed webhook (`200` valid, `401` invalid/stale) + overdue reminder flow.
- Run `graphify update`.

## Reporting Format
Report: (1) Workflow files created/modified, (2) Webhook `200`/`401` and overdue-reminder test results, (3) `graphify update` confirmation, (4) Handoff notes for Phase 5.
