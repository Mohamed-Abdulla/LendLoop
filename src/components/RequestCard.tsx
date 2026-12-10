"use client";

import { BellRing } from "lucide-react";
import { StatusBadge } from "@/components/StatusBadge";
import { Badge } from "@/components/ui/badge";
import type { RequestStatus } from "@/constants/requests";
import type { Id } from "../../convex/_generated/dataModel";

interface BorrowRequestItem {
  _id: Id<"borrowRequests">;
  toolId: Id<"tools">;
  toolName?: string;
  startDate: number;
  endDate: number;
  status: RequestStatus;
  notes?: string;
}

export interface AutomationInfo {
  eventType: string;
  status: string;
  createdAt: number;
}

interface RequestCardProps {
  request: BorrowRequestItem;
  mode: "incoming" | "mine";
  busy: boolean;
  automation?: AutomationInfo;
  onApprove?: (id: Id<"borrowRequests">) => void;
  onDecline?: (id: Id<"borrowRequests">) => void;
  onMarkReturned?: (id: Id<"borrowRequests">) => void;
  onCancel?: (id: Id<"borrowRequests">) => void;
}

function formatDate(ts: number) {
  return new Date(ts).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatTimeAgo(ts: number) {
  const diffMs = Math.max(0, Date.now() - ts);
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

function formatAutomationLabel(info: AutomationInfo) {
  const action =
    info.eventType === "loan.reminder"
      ? "Reminder sent"
      : info.eventType.replace(".", " ");
  return `${action} ${formatTimeAgo(info.createdAt)}`;
}

export function RequestCard({
  request,
  mode,
  busy,
  automation,
  onApprove,
  onDecline,
  onMarkReturned,
  onCancel,
}: RequestCardProps) {
  return (
    <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#E7E5E4] bg-[#FFFFFF] p-5 shadow-sm sm:flex-row sm:items-center">
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold text-[#1C1917]">
            {request.toolName ?? request.toolId}
          </span>
          <StatusBadge variant="request" status={request.status} />
          {automation && (
            <Badge
              variant="outline"
              className="border-[#D97706]/30 bg-[#D97706]/10 text-[#D97706]"
            >
              <BellRing className="mr-1 h-3 w-3" />
              {formatAutomationLabel(automation)}
            </Badge>
          )}
        </div>
        <p className="text-xs text-[#57534E]">
          {formatDate(request.startDate)} → {formatDate(request.endDate)}
        </p>
        {request.notes && (
          <p className="text-sm text-[#44403C]">Note: {request.notes}</p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {mode === "incoming" && request.status === "pending" && (
          <>
            <button
              type="button"
              disabled={busy}
              onClick={() => onApprove?.(request._id)}
              className="rounded-lg bg-[#15803D] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#166534] disabled:opacity-50"
            >
              Approve
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => onDecline?.(request._id)}
              className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
            >
              Decline
            </button>
          </>
        )}

        {mode === "incoming" && request.status === "approved" && (
          <button
            type="button"
            disabled={busy}
            onClick={() => onMarkReturned?.(request._id)}
            className="rounded-lg bg-[#D97706] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#B45309] disabled:opacity-50"
          >
            Mark Returned
          </button>
        )}

        {mode === "mine" && request.status === "pending" && (
          <button
            type="button"
            disabled={busy}
            onClick={() => onCancel?.(request._id)}
            className="rounded-lg border border-[#E7E5E4] px-3 py-1.5 text-xs font-medium text-[#44403C] hover:bg-[#FAF8F5] disabled:opacity-50"
          >
            Cancel Request
          </button>
        )}
      </div>
    </div>
  );
}
