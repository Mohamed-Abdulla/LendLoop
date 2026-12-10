#!/usr/bin/env bash
set -euo pipefail

# Guard 0: Knowledge graph active
if [[ ! -f "graphify-out/graph.json" || ! -f "graphify-out/GRAPH_REPORT.md" ]]; then
  echo "FAIL [Guard 0]: graphify-out/graph.json or GRAPH_REPORT.md missing. Run 'graphify update'."
  exit 1
fi
echo "PASS [Guard 0]: Knowledge graph active"

# Guard 1: Zero import cycles in GRAPH_REPORT.md
if grep -q "## Import Cycles" graphify-out/GRAPH_REPORT.md && ! grep -A 2 "## Import Cycles" graphify-out/GRAPH_REPORT.md | grep -q "None detected"; then
  echo "FAIL [Guard 1]: Import cycle detected in graphify-out/GRAPH_REPORT.md"
  exit 1
fi
echo "PASS [Guard 1]: Zero import cycles in GRAPH_REPORT.md"

# Guard 2: Core security/env modules registered in knowledge graph
for mod in "convex/lib/rbac.ts" "convex/lib/hmac.ts" "convex/lib/env.ts" "src/lib/env.ts"; do
  if ! grep -q "$mod" graphify-out/graph.json; then
    echo "FAIL [Guard 2]: $mod not registered in graphify-out/graph.json. Run 'graphify update'."
    exit 1
  fi
done
echo "PASS [Guard 2]: Core security & env modules registered in knowledge graph"

# Guard 3: src/ never directly imports convex/lib/env or convex/lib/hmac
if grep -rnE "convex/lib/(env|hmac)" src/ >/dev/null 2>&1; then
  echo "FAIL [Guard 3]: src/ directly imports server-only convex/lib/env or convex/lib/hmac"
  exit 1
fi
echo "PASS [Guard 3]: src/ does not import server-only Convex helpers"

# Guard 4: No off-palette purple/indigo/violet Tailwind classes in src/
if grep -rnE '\b(bg|text|border|ring|from|to|via|fill|stroke)-(purple|indigo|violet)-[0-9]+\b' src/ >/dev/null 2>&1; then
  echo "FAIL [Guard 4]: Off-palette purple/indigo/violet Tailwind class found in src/"
  exit 1
fi
echo "PASS [Guard 4]: No off-palette purple/indigo/violet classes in src/"

# Guard 5: No hardcoded secret fallbacks in src/ or convex/
if grep -rnEi '\|\|\s*["'\''`](sk_test_|pk_test_|replace_with_|dev-secret|changeme)' src/ convex/ --exclude-dir=_generated >/dev/null 2>&1; then
  echo "FAIL [Guard 5]: Hardcoded secret fallback found in src/ or convex/"
  exit 1
fi
echo "PASS [Guard 5]: No hardcoded secret fallbacks in src/ or convex/"

# Guard 6: .env.local is gitignored
if ! git check-ignore -q .env.local; then
  echo "FAIL [Guard 6]: .env.local is NOT gitignored"
  exit 1
fi
echo "PASS [Guard 6]: .env.local is gitignored"

# Guard 7: TypeScript type check
npx tsc --noEmit
echo "PASS [Guard 7]: npx tsc --noEmit passed"
