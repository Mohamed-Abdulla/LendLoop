"use client";

import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  type Node,
  type Edge,
  BackgroundVariant,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

const initialNodes: Node[] = [
  {
    id: "nextjs",
    position: { x: 60, y: 140 },
    data: {
      label: (
        <div className="space-y-1 text-left">
          <div className="text-xs font-mono uppercase tracking-wider text-[#10B981]">
            Frontend &amp; Auth
          </div>
          <div className="text-sm font-semibold text-zinc-100">
            Next.js App Router
          </div>
          <div className="text-xs text-zinc-400">
            Clerk Auth · shadcn/ui · Obsidian Theme
          </div>
        </div>
      ),
    },
    style: {
      background: "#0D1117",
      border: "1px solid #10B981",
      borderRadius: "12px",
      padding: "14px 16px",
      width: 240,
      boxShadow: "0 0 24px rgba(16, 185, 129, 0.12)",
    },
  },
  {
    id: "convex",
    position: { x: 390, y: 140 },
    data: {
      label: (
        <div className="space-y-1 text-left">
          <div className="text-xs font-mono uppercase tracking-wider text-[#10B981]">
            Backend &amp; State
          </div>
          <div className="text-sm font-semibold text-zinc-100">
            Convex (Self-Hosted)
          </div>
          <div className="text-xs text-zinc-400">
            Server RBAC · Loan State Machine · Scheduler
          </div>
        </div>
      ),
    },
    style: {
      background: "#0D1117",
      border: "1px solid #10B981",
      borderRadius: "12px",
      padding: "14px 16px",
      width: 260,
      boxShadow: "0 0 24px rgba(16, 185, 129, 0.12)",
    },
  },
  {
    id: "n8n",
    position: { x: 740, y: 140 },
    data: {
      label: (
        <div className="space-y-1 text-left">
          <div className="text-xs font-mono uppercase tracking-wider text-[#F59E0B]">
            Automation &amp; Webhooks
          </div>
          <div className="text-sm font-semibold text-zinc-100">
            n8n Workflow Engine
          </div>
          <div className="text-xs text-zinc-400">
            HMAC-SHA256 · Idempotent Overdue Reminders
          </div>
        </div>
      ),
    },
    style: {
      background: "#0D1117",
      border: "1px solid #F59E0B",
      borderRadius: "12px",
      padding: "14px 16px",
      width: 260,
      boxShadow: "0 0 24px rgba(245, 158, 11, 0.12)",
    },
  },
];

const initialEdges: Edge[] = [
  {
    id: "nextjs-convex",
    source: "nextjs",
    target: "convex",
    label: "Clerk JWT + Queries/Mutations",
    animated: true,
    style: { stroke: "#10B981", strokeWidth: 2 },
    labelStyle: { fill: "#A1A1AA", fontSize: 11, fontFamily: "monospace" },
    labelBgStyle: { fill: "#090C10", fillOpacity: 0.9 },
  },
  {
    id: "convex-n8n",
    source: "convex",
    target: "n8n",
    label: "HMAC-SHA256 Signed Webhook",
    animated: true,
    style: { stroke: "#F59E0B", strokeWidth: 2 },
    labelStyle: { fill: "#F59E0B", fontSize: 11, fontFamily: "monospace" },
    labelBgStyle: { fill: "#090C10", fillOpacity: 0.9 },
  },
];

export default function ArchitecturePage() {
  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6">
      <div className="flex flex-col gap-2">
        <span className="text-xs font-mono uppercase tracking-widest text-[#10B981]">
          System Architecture
        </span>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-100 sm:text-3xl">
          LendLoop End-to-End Data &amp; Automation Flow
        </h1>
        <p className="max-w-2xl text-sm text-zinc-400">
          Interactive visualization of the Next.js App Router frontend,
          self-hosted Convex backend (RBAC &amp; loan state machine), and n8n
          automation engine (HMAC-SHA256 webhooks &amp; idempotent overdue
          reminders).
        </p>
      </div>

      <div className="h-[520px] w-full overflow-hidden rounded-xl border border-zinc-800 bg-[#090C10]">
        <ReactFlow
          nodes={initialNodes}
          edges={initialEdges}
          fitView
          proOptions={{ hideAttribution: true }}
        >
          <Background
            variant={BackgroundVariant.Dots}
            gap={20}
            size={1}
            color="#27272A"
          />
          <Controls className="!border-zinc-800 !bg-[#0D1117] !text-zinc-200" />
          <MiniMap
            nodeColor={(node) =>
              node.id === "n8n" ? "#F59E0B" : "#10B981"
            }
            maskColor="rgba(9, 12, 16, 0.8)"
            className="!border-zinc-800 !bg-[#0D1117]"
          />
        </ReactFlow>
      </div>
    </div>
  );
}
