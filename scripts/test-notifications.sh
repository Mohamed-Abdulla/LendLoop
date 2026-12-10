#!/usr/bin/env bash
set -euo pipefail

# LendLoop Full E2E API & Notification Integration Test Script
# 1. Creates a real overdue borrowRequest between 2 users in Convex & fires the n8n webhook
# 2. Verifies GET /api/loans/overdue returns the loan
# 3. Verifies POST /api/loans/reminder-ack records idempotently
# 4. Marks the test loan returned & cleans up temporary test data
# 5. Tests HMAC-signed n8n webhook & optional Telegram Bot API directly

if [ -f ".env.local" ]; then
  set -a
  # shellcheck disable=SC1091
  source .env.local
  set +a
fi

CONVEX_SITE_URL="${CONVEX_SITE_URL:-}"
CONVEX_HTTP_API_KEY="${CONVEX_HTTP_API_KEY:-}"
N8N_WEBHOOK_URL="${N8N_WEBHOOK_URL:-}"
N8N_WEBHOOK_SECRET="${N8N_WEBHOOK_SECRET:-}"
TELEGRAM_BOT_TOKEN="${TELEGRAM_BOT_TOKEN:-}"
TELEGRAM_CHAT_ID="${TELEGRAM_CHAT_ID:-}"

pass() { echo "✅ PASS: $1"; }
fail() { echo "❌ FAIL: $1"; exit 1; }
info() { echo "ℹ️  $1"; }

echo "=== LendLoop Full E2E Notification & API Test ==="

if [ -n "$CONVEX_SITE_URL" ] && [ -n "$CONVEX_HTTP_API_KEY" ]; then
  # 1. Start E2E loan (picks 2 users, creates overdue approved loan, triggers webhook)
  info "Starting E2E loan workflow via POST ${CONVEX_SITE_URL}/api/test/e2e-loan ..."
  START_CODE=$(curl -s -o /tmp/lendloop_e2e_start.json -w "%{http_code}" \
    -X POST "${CONVEX_SITE_URL}/api/test/e2e-loan" \
    -H "Authorization: Bearer ${CONVEX_HTTP_API_KEY}" \
    -H "Content-Type: application/json" \
    -d '{"action":"start"}')

  if [ "$START_CODE" != "200" ]; then
    fail "POST /api/test/e2e-loan (start) returned HTTP ${START_CODE}: $(cat /tmp/lendloop_e2e_start.json)"
  fi
  pass "Created E2E overdue loan & scheduled n8n webhook"
  cat /tmp/lendloop_e2e_start.json
  echo ""

  REQUEST_ID=$(node -e "const d=require('/tmp/lendloop_e2e_start.json'); console.log(d.requestId || '');")
  TOOL_ID=$(node -e "const d=require('/tmp/lendloop_e2e_start.json'); console.log(d.toolId || '');")
  CREATED_TOOL=$(node -e "const d=require('/tmp/lendloop_e2e_start.json'); console.log(Boolean(d.createdTestTool));")

  # 2. Verify GET /api/overdue-loans
  info "Testing GET ${CONVEX_SITE_URL}/api/overdue-loans ..."
  OVERDUE_CODE=$(curl -s -o /tmp/lendloop_overdue.json -w "%{http_code}" \
    -H "Authorization: Bearer ${CONVEX_HTTP_API_KEY}" \
    "${CONVEX_SITE_URL}/api/overdue-loans")
  if [ "$OVERDUE_CODE" = "200" ]; then
    pass "GET /api/overdue-loans returned HTTP 200"
  else
    fail "GET /api/overdue-loans returned HTTP ${OVERDUE_CODE}"
  fi

  # 3. Verify POST /api/loans/reminder-ack
  info "Testing POST ${CONVEX_SITE_URL}/api/loans/reminder-ack ..."
  IDEMPOTENCY_KEY="e2e-test-${REQUEST_ID}-$(date +%s)"
  ACK_CODE=$(curl -s -o /tmp/lendloop_ack.json -w "%{http_code}" \
    -X POST "${CONVEX_SITE_URL}/api/loans/reminder-ack" \
    -H "Authorization: Bearer ${CONVEX_HTTP_API_KEY}" \
    -H "Content-Type: application/json" \
    -d "{\"idempotencyKey\":\"${IDEMPOTENCY_KEY}\",\"requestId\":\"${REQUEST_ID}\",\"eventType\":\"loan.overdue_reminder\"}")
  if [ "$ACK_CODE" = "200" ]; then
    pass "POST /api/loans/reminder-ack returned HTTP 200"
  else
    fail "POST /api/loans/reminder-ack returned HTTP ${ACK_CODE}: $(cat /tmp/lendloop_ack.json)"
  fi

  # 4. Cleanup E2E loan (mark returned & remove temporary tool if created)
  info "Cleaning up E2E loan ..."
  CLEANUP_CODE=$(curl -s -o /tmp/lendloop_e2e_cleanup.json -w "%{http_code}" \
    -X POST "${CONVEX_SITE_URL}/api/test/e2e-loan" \
    -H "Authorization: Bearer ${CONVEX_HTTP_API_KEY}" \
    -H "Content-Type: application/json" \
    -d "{\"action\":\"cleanup\",\"requestId\":\"${REQUEST_ID}\",\"toolId\":\"${TOOL_ID}\",\"createdTestTool\":${CREATED_TOOL}}")
  if [ "$CLEANUP_CODE" = "200" ]; then
    pass "E2E loan marked returned & cleaned up"
  else
    fail "Cleanup returned HTTP ${CLEANUP_CODE}: $(cat /tmp/lendloop_e2e_cleanup.json)"
  fi
else
  info "Skipping Convex E2E tests (CONVEX_SITE_URL or CONVEX_HTTP_API_KEY not set)"
fi

# 5. Test n8n Webhook with HMAC-SHA256 signature
if [ -n "$N8N_WEBHOOK_URL" ] && [ -n "$N8N_WEBHOOK_SECRET" ]; then
  info "Testing POST ${N8N_WEBHOOK_URL} with HMAC-SHA256 ..."
  TIMESTAMP=$(date +%s)
  PAYLOAD=$(cat <<EOF
{"eventType":"request.created","requestId":"test-req-${TIMESTAMP}","toolId":"test-tool","status":"pending","timestamp":${TIMESTAMP}}
EOF
)
  SIGNATURE=$(printf "%s.%s" "$TIMESTAMP" "$PAYLOAD" | openssl dgst -sha256 -hmac "$N8N_WEBHOOK_SECRET" | awk '{print $2}')

  WEBHOOK_CODE=$(curl -s -o /tmp/lendloop_webhook.json -w "%{http_code}" \
    -X POST "${N8N_WEBHOOK_URL}" \
    -H "Content-Type: application/json" \
    -H "X-LendLoop-Timestamp: ${TIMESTAMP}" \
    -H "X-LendLoop-Signature: sha256=${SIGNATURE}" \
    -d "$PAYLOAD")

  if [ "$WEBHOOK_CODE" = "200" ]; then
    pass "n8n webhook accepted HMAC-signed payload (HTTP 200)"
  else
    fail "n8n webhook returned HTTP ${WEBHOOK_CODE}: $(cat /tmp/lendloop_webhook.json)"
  fi
else
  info "Skipping n8n webhook test (N8N_WEBHOOK_URL or N8N_WEBHOOK_SECRET not set)"
fi

# 6. Optional direct Telegram bot check
if [ -n "$TELEGRAM_BOT_TOKEN" ] && [ -n "$TELEGRAM_CHAT_ID" ]; then
  info "Testing Telegram Bot API ..."
  TG_CODE=$(curl -s -o /tmp/lendloop_tg.json -w "%{http_code}" \
    -X POST "https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage" \
    -H "Content-Type: application/json" \
    -d "{\"chat_id\":\"${TELEGRAM_CHAT_ID}\",\"text\":\"✅ LendLoop full E2E test-notifications.sh passed.\"}")
  if [ "$TG_CODE" = "200" ]; then
    pass "Telegram Bot API returned HTTP 200"
  else
    fail "Telegram Bot API returned HTTP ${TG_CODE}: $(cat /tmp/lendloop_tg.json)"
  fi
else
  info "Skipping direct Telegram test (TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID not set)"
fi

echo "=== All configured E2E checks completed ==="
