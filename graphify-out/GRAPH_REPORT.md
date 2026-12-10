# Graph Report - LendLoop  (2026-12-10)

## Corpus Check
- 25 files · ~5,151 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 2, .ico 1, .css 1)

## Summary
- 200 nodes · 218 edges · 20 communities (19 shown, 1 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 2 edges (avg confidence: 0.95)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `86eb7bf0`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- package.json
- dependencies
- components.json
- n8n
- compilerOptions
- Phase 1: Foundation, Docker & Theme Setup — Completed
- web
- LendLoop — Agent Rules & Engineering Standards
- LendLoop — Implementation Plan (Fluence International Take-Home)
- next
- architecture/page.tsx
- Phase 2: Convex Backend, RBAC & Security Contracts
- Phase 3: n8n Workflows & Reliability
- Phase 4: Frontend Features & UI
- Phase 5: Security Tests, E2E Verification & Documentation
- scripts
- README.md
- AGENTS.md
- button.tsx
- services

## God Nodes (most connected - your core abstractions)
1. `compilerOptions` - 16 edges
2. `Phase 1: Foundation, Docker & Theme Setup — Completed` - 7 edges
3. `LendLoop — Implementation Plan (Fluence International Take-Home)` - 7 edges
4. `tailwind` - 6 edges
5. `aliases` - 6 edges
6. `LendLoop — Agent Rules & Engineering Standards` - 6 edges
7. `web` - 5 edges
8. `n8n` - 5 edges
9. `scripts` - 5 edges
10. `@clerk/nextjs` - 5 edges

## Surprising Connections (you probably didn't know these)
- `Scope & Deliverables` --references--> `ConvexClientProvider()`  [INFERRED]
  docs/PHASE_1_FOUNDATION_AND_DOCKER.md → src/components/providers/convex-client-provider.tsx
- `2. Clerk Core 3 & Convex Provider Setup` --references--> `ConvexClientProvider()`  [INFERRED]
  docs/completed/PHASE_1_COMPLETED.md → src/components/providers/convex-client-provider.tsx
- `RootLayout()` --calls--> `ConvexClientProvider()`  [EXTRACTED]
  src/app/layout.tsx → src/components/providers/convex-client-provider.tsx

## Import Cycles
- None detected.

## Communities (20 total, 1 thin omitted)

### Community 0 - "package.json"
Cohesion: 0.11
Nodes (23): eslintConfig, react-dom@19.3.1, devDependencies, eslint@^9, eslint-config-next@16.5.1, tailwindcss@4.3.3, @tailwindcss/turbopack@4.3.3, @types/node@^20 (+15 more)

### Community 1 - "dependencies"
Cohesion: 0.10
Nodes (21): 2. Clerk Core 3 & Convex Provider Setup, dependencies, @clerk/nextjs@^7.12.4, convex@^1.51.2, lucide-react@^1.89.0, react@19.3.1, shadcn@^4.24.1, tw-animate-css@^1.4.0 (+13 more)

### Community 2 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 3 - "n8n"
Cohesion: 0.17
Nodes (11): driver, environment, image, networks, volumes, networks, lendloop-net, services (+3 more)

### Community 4 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 5 - "Phase 1: Foundation, Docker & Theme Setup — Completed"
Cohesion: 0.15
Nodes (10): 1. Next.js App Router Scaffold & Dependencies, 3. Obsidian Theme & `/architecture` Visualizer, 4. Docker & Environment Configuration, 5. Governance & Rules, 6. Verification Results, Phase 1: Foundation, Docker & Theme Setup — Completed, Phase 1: Foundation, Docker & Theme Setup, Reporting Format (+2 more)

### Community 6 - "web"
Cohesion: 0.20
Nodes (10): NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY, NEXT_PUBLIC_CONVEX_URL, args, context, dockerfile, web, build, environment (+2 more)

### Community 7 - "LendLoop — Agent Rules & Engineering Standards"
Cohesion: 0.22
Nodes (7): 1. Skills & Token-Saving Workflow, 2. Git Workflow Rules (STRICT), 3. Architecture & Security Standards, 4. UI & Anti-AI-Slop Standards, 5. Verification & Reporting, LendLoop — Agent Rules & Engineering Standards, LendLoop — Gemini Agent Rules

### Community 8 - "LendLoop — Implementation Plan (Fluence International Take-Home)"
Cohesion: 0.25
Nodes (7): 1. Requirements & Application Context, 2. Locked Design Decisions, 3. Feature-Based Directory Structure, 4. Backend & Security Contracts (`convex/`), 5. n8n Workflows (`n8n/workflows/`), 6. Verification Plan, LendLoop — Implementation Plan (Fluence International Take-Home)

### Community 9 - "next"
Cohesion: 0.33
Nodes (3): nextConfig, next@16.5.1, next

### Community 10 - "architecture/page.tsx"
Cohesion: 0.33
Nodes (4): @xyflow/react@^13.0.3, @xyflow/react, initialEdges, initialNodes

### Community 11 - "Phase 2: Convex Backend, RBAC & Security Contracts"
Cohesion: 0.40
Nodes (4): Phase 2: Convex Backend, RBAC & Security Contracts, Reporting Format, Scope & Deliverables, Verification

### Community 12 - "Phase 3: n8n Workflows & Reliability"
Cohesion: 0.40
Nodes (4): Phase 3: n8n Workflows & Reliability, Reporting Format, Scope & Deliverables, Verification

### Community 13 - "Phase 4: Frontend Features & UI"
Cohesion: 0.40
Nodes (4): Phase 4: Frontend Features & UI, Reporting Format, Scope & Deliverables, Verification

### Community 14 - "Phase 5: Security Tests, E2E Verification & Documentation"
Cohesion: 0.40
Nodes (4): Phase 5: Security Tests, E2E Verification & Documentation, Reporting Format, Scope & Deliverables, Verification

### Community 15 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, build, dev, lint, start

### Community 16 - "README.md"
Cohesion: 0.50
Nodes (3): Deploy on Vercel, Getting Started, Learn More

### Community 18 - "button.tsx"
Cohesion: 0.22
Nodes (8): @base-ui/react@^1.9.0, class-variance-authority@^0.7.1, cn@^0.5.2, @base-ui/react, class-variance-authority, cn, Button(), buttonVariants

### Community 19 - "services"
Cohesion: 0.50
Nodes (3): ports, services, n8n

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ConvexClientProvider()` connect `dependencies` to `Phase 1: Foundation, Docker & Theme Setup — Completed`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.11 - nodes in this community are weakly interconnected._
- **Why does `next` connect `next` to `package.json`, `dependencies`?**
  _High betweenness centrality (0.031) - this node is a cross-community bridge._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.1 - nodes in this community are weakly interconnected._
- **Why does `@clerk/nextjs` connect `dependencies` to `package.json`?**
  _High betweenness centrality (0.031) - this node is a cross-community bridge._
- **Should `components.json` be split into smaller, more focused modules?**
  _Cohesion score 0.09090909090909091 - nodes in this community are weakly interconnected._
- **Should `compilerOptions` be split into smaller, more focused modules?**
  _Cohesion score 0.10526315789473684 - nodes in this community are weakly interconnected._