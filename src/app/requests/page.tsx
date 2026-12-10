"use client";

import { useState } from "react";
import { useMutation, usePaginatedQuery, useQuery } from "convex/react";
import { toast } from "sonner";
import { RequestCard } from "@/components/RequestCard";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";

type TabType = "incoming" | "mine";

export default function RequestsPage() {
  const currentUser = useQuery(api.users.getCurrentUser);
  const [activeTab, setActiveTab] = useState<TabType>("incoming");
  const [busyId, setBusyId] = useState<Id<"borrowRequests"> | null>(null);

  const incoming = usePaginatedQuery(
    api.requests.listIncomingRequests,
    currentUser ? {} : "skip",
    { initialNumItems: 20 },
  );

  const mine = usePaginatedQuery(
    api.requests.listMyRequests,
    currentUser ? {} : "skip",
    { initialNumItems: 20 },
  );

  const activeFeed = activeTab === "incoming" ? incoming : mine;
  const requestIds = activeFeed.results.map((r) => r._id);

  const automationByRequest = useQuery(
    api.requests.getRecentAutomationForRequests,
    currentUser && requestIds.length > 0 ? { requestIds } : "skip",
  );

  const approveRequest = useMutation(api.requests.approveRequest);
  const declineRequest = useMutation(api.requests.declineRequest);
  const markReturned = useMutation(api.requests.markReturned);
  const cancelRequest = useMutation(api.requests.cancelRequest);

  const runAction = async (
    requestId: Id<"borrowRequests">,
    fn: () => Promise<unknown>,
    successMsg: string,
  ) => {
    setBusyId(requestId);
    try {
      await fn();
      toast.success(successMsg);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Action failed.");
    } finally {
      setBusyId(null);
    }
  };

  if (currentUser === undefined) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] px-4 py-10">
        <div className="mx-auto max-w-5xl rounded-xl border border-[#E7E5E4] bg-[#FFFFFF] p-8 text-center text-sm text-[#57534E]">
          Loading requests...
        </div>
      </div>
    );
  }

  if (currentUser === null) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] px-4 py-10">
        <div className="mx-auto max-w-5xl rounded-xl border border-[#E7E5E4] bg-[#FFFFFF] p-8 text-center">
          <h1 className="text-xl font-semibold text-[#1C1917]">
            Borrow Requests
          </h1>
          <p className="mt-2 text-sm text-[#57534E]">
            Please sign in to view incoming and outgoing borrow requests.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF8F5] px-4 py-8">
      <div className="mx-auto max-w-5xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[#1C1917]">
            Borrow Requests
          </h1>
          <p className="mt-1 text-sm text-[#57534E]">
            Review requests for your tools or track tools you&apos;ve requested.
          </p>
        </div>

        <div className="flex gap-2 border-b border-[#E7E5E4]">
          <button
            type="button"
            onClick={() => setActiveTab("incoming")}
            className={`border-b-2 px-4 py-2 text-sm font-medium transition ${
              activeTab === "incoming"
                ? "border-[#15803D] text-[#15803D]"
                : "border-transparent text-[#57534E] hover:text-[#1C1917]"
            }`}
          >
            Incoming Requests
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("mine")}
            className={`border-b-2 px-4 py-2 text-sm font-medium transition ${
              activeTab === "mine"
                ? "border-[#15803D] text-[#15803D]"
                : "border-transparent text-[#57534E] hover:text-[#1C1917]"
            }`}
          >
            My Borrow Requests
          </button>
        </div>

        {activeFeed.status === "LoadingFirstPage" ? (
          <div className="rounded-xl border border-[#E7E5E4] bg-[#FFFFFF] p-8 text-center text-sm text-[#57534E]">
            Loading requests...
          </div>
        ) : activeFeed.results.length === 0 ? (
          <div className="rounded-xl border border-[#E7E5E4] bg-[#FFFFFF] p-8 text-center text-sm text-[#57534E]">
            {activeTab === "incoming"
              ? "No incoming borrow requests yet."
              : "You haven't requested to borrow any tools yet."}
          </div>
        ) : (
          <div className="space-y-3">
            {[...activeFeed.results]
              .sort((a, b) => b.updatedAt - a.updatedAt)
              .map((req) => (
                <RequestCard
                key={req._id}
                request={req}
                mode={activeTab}
                busy={busyId === req._id}
                automation={automationByRequest?.[req._id]}
                onApprove={(id) =>
                  runAction(
                    id,
                    () => approveRequest({ requestId: id }),
                    "Request approved.",
                  )
                }
                onDecline={(id) =>
                  runAction(
                    id,
                    () => declineRequest({ requestId: id }),
                    "Request declined.",
                  )
                }
                onMarkReturned={(id) =>
                  runAction(
                    id,
                    () => markReturned({ requestId: id }),
                    "Tool marked as returned.",
                  )
                }
                onCancel={(id) =>
                  runAction(
                    id,
                    () => cancelRequest({ requestId: id }),
                    "Request cancelled.",
                  )
                }
              />
            ))}
          </div>
        )}

        {activeFeed.status === "CanLoadMore" && (
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => activeFeed.loadMore(20)}
              className="rounded-lg border border-[#E7E5E4] bg-[#FFFFFF] px-4 py-2 text-sm font-medium text-[#1C1917] hover:bg-[#FAF8F5]"
            >
              Load More
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
