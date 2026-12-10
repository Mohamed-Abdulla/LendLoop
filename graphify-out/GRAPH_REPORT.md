# Graph Report - LendLoop  (2026-12-10)

## Corpus Check
- 40 files · ~10,154 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 2, .ico 1, .css 1)

## Summary
- 287 nodes · 398 edges · 18 communities
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 18 edges (avg confidence: 0.95)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `1e9dc15c`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- convex
- package.json
- components.json
- n8n
- compilerOptions
- Phase 1: Foundation, Docker & Theme Setup — Completed
- http.ts
- LendLoop — Agent Rules & Engineering Standards
- src/lib/env.ts
- next
- Phase 2: Convex Backend, RBAC & Security Contracts
- requests.ts
- Phase 3: n8n Workflows & Reliability
- Phase 4: Frontend Features & UI
- Phase 5: Security Tests, E2E Verification & Documentation
- README.md
- AGENTS.md
- services

## God Nodes (most connected - your core abstractions)
1. `requireUser()` - 16 edges
2. `compilerOptions` - 16 edges
3. `convex` - 14 edges
4. `requireOwnerOrAdmin()` - 12 edges
5. `1. Files Created / Modified` - 11 edges
6. `requireAdmin()` - 8 edges
7. `LendLoop — Agent Rules & Engineering Standards` - 7 edges
8. `Phase 1: Foundation, Docker & Theme Setup — Completed` - 7 edges
9. `tailwind` - 6 edges
10. `aliases` - 6 edges

## Surprising Connections (you probably didn't know these)
- `2. Schema Tables & Indexes` --references--> `requireUser()`  [INFERRED]
  docs/completed/PHASE_2_COMPLETED.md → convex/lib/rbac.ts
- `1. Files Created / Modified` --references--> `getServerEnv()`  [INFERRED]
  docs/completed/PHASE_2_COMPLETED.md → src/lib/env.ts
- `1. Files Created / Modified` --references--> `requireUser()`  [INFERRED]
  docs/completed/PHASE_2_COMPLETED.md → convex/lib/rbac.ts
- `3. End-to-End Technical Walkthrough` --references--> `requireUser()`  [INFERRED]
  docs/completed/PHASE_2_COMPLETED.md → convex/lib/rbac.ts
- `Scope & Deliverables` --references--> `requireUser()`  [INFERRED]
  docs/PHASE_2_CONVEX_BACKEND_AND_SECURITY.md → convex/lib/rbac.ts

## Import Cycles
- None detected.

## Communities (18 total, 0 thin omitted)

### Community 0 - "convex"
Cohesion: 0.13
Nodes (11): DataModel, Doc, Id, TableNames, ActionCtx, DatabaseReader, DatabaseWriter, Env (+3 more)

### Community 1 - "package.json"
Cohesion: 0.05
Nodes (48): eslintConfig, dependencies, @base-ui/react@^1.9.0, class-variance-authority@^0.7.1, cn@^0.5.2, convex@^1.51.2, lucide-react@^1.89.0, react-dom@19.3.1 (+40 more)

### Community 2 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 3 - "n8n"
Cohesion: 0.09
Nodes (21): NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY, NEXT_PUBLIC_CONVEX_URL, args, context, dockerfile, driver, environment, image (+13 more)

### Community 4 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 5 - "Phase 1: Foundation, Docker & Theme Setup — Completed"
Cohesion: 0.08
Nodes (22): 1. Next.js App Router Scaffold & Dependencies, 2. Clerk Core 3 & Convex Provider Setup, 3. Obsidian Theme & `/architecture` Visualizer, 4. Docker & Environment Configuration, 5. Governance & Rules, 6. Verification Results, Phase 1: Foundation, Docker & Theme Setup — Completed, Phase 1: Foundation, Docker & Theme Setup (+14 more)

### Community 6 - "http.ts"
Cohesion: 0.15
Nodes (19): api, components, internal, authorizeBearerRequest(), http, jsonResponse(), getAdminEmails(), getConvexHttpApiKey() (+11 more)

### Community 7 - "LendLoop — Agent Rules & Engineering Standards"
Cohesion: 0.20
Nodes (8): 1. Skills & Token-Saving Workflow, 2. Git Workflow Rules (STRICT), 3. Architecture & Security Standards, 4. UI & Anti-AI-Slop Standards, 5. Verification & Reporting, LendLoop — Agent Rules & Engineering Standards, This is NOT the Convex you know, LendLoop — Gemini Agent Rules

### Community 8 - "src/lib/env.ts"
Cohesion: 0.22
Nodes (8): zod@^4.6.7, zod, ClientEnv, clientEnv, clientEnvSchema, getServerEnv(), ServerEnv, serverEnvSchema

### Community 9 - "next"
Cohesion: 0.33
Nodes (3): nextConfig, next@16.5.1, next

### Community 10 - "Phase 2: Convex Backend, RBAC & Security Contracts"
Cohesion: 0.40
Nodes (4): Phase 2: Convex Backend, RBAC & Security Contracts, Reporting Format, Scope & Deliverables, Verification

### Community 11 - "requests.ts"
Cohesion: 0.09
Nodes (36): action, env, httpAction, internalAction, internalMutation, internalQuery, mutation, query (+28 more)

### Community 12 - "Phase 3: n8n Workflows & Reliability"
Cohesion: 0.40
Nodes (4): Phase 3: n8n Workflows & Reliability, Reporting Format, Scope & Deliverables, Verification

### Community 13 - "Phase 4: Frontend Features & UI"
Cohesion: 0.40
Nodes (4): Phase 4: Frontend Features & UI, Reporting Format, Scope & Deliverables, Verification

### Community 14 - "Phase 5: Security Tests, E2E Verification & Documentation"
Cohesion: 0.40
Nodes (4): Phase 5: Security Tests, E2E Verification & Documentation, Reporting Format, Scope & Deliverables, Verification

### Community 16 - "README.md"
Cohesion: 0.50
Nodes (3): Deploy on Vercel, Getting Started, Learn More

### Community 17 - "AGENTS.md"
Cohesion: 0.50
Nodes (3): Next.js upgrade reminders, This is NOT the Convex you know, This is NOT the Next.js you know

### Community 19 - "services"
Cohesion: 0.50
Nodes (3): ports, services, n8n

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `convex` connect `convex` to `package.json`, `requests.ts`, `Phase 1: Foundation, Docker & Theme Setup — Completed`, `http.ts`?**
  _High betweenness centrality (0.237) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `requireUser()` (e.g. with `1. Files Created / Modified` and `2. Schema Tables & Indexes`) actually correct?**
  _`requireUser()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **Should `convex` be split into smaller, more focused modules?**
  _Cohesion score 0.13333333333333333 - nodes in this community are weakly interconnected._
- **Why does `dependencies` connect `package.json` to `src/lib/env.ts`, `next`, `Phase 1: Foundation, Docker & Theme Setup — Completed`?**
  _High betweenness centrality (0.033) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `requireOwnerOrAdmin()` (e.g. with `1. Files Created / Modified` and `3. End-to-End Technical Walkthrough`) actually correct?**
  _`requireOwnerOrAdmin()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.05101327742837177 - nodes in this community are weakly interconnected._
- **Should `components.json` be split into smaller, more focused modules?**
  _Cohesion score 0.09090909090909091 - nodes in this community are weakly interconnected._