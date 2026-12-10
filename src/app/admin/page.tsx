"use client";

import { useMemo, useState } from "react";
import {
  useConvexAuth,
  useMutation,
  usePaginatedQuery,
  useQuery,
} from "convex/react";
import { toast } from "sonner";
import { StatusBadge } from "@/components/StatusBadge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { CONDITION_LABELS } from "@/constants/tools";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";

function formatDate(ts: number) {
  return new Date(ts).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function AdminPage() {
  const { isAuthenticated, isLoading: isAuthLoading } = useConvexAuth();
  const currentUser = useQuery(
    api.users.getCurrentUser,
    isAuthenticated ? {} : "skip",
  );
  const isAdmin = isAuthenticated && currentUser?.role === "admin";

  const users = useQuery(api.users.listAllUsers, isAdmin ? {} : "skip");

  const userById = useMemo(() => {
    const map = new Map<
      string,
      { name: string; email: string; isTrustedLender: boolean }
    >();
    if (users) {
      for (const u of users) {
        map.set(u._id, u);
      }
    }
    return map;
  }, [users]);

  const {
    results: requests,
    status,
    loadMore,
  } = usePaginatedQuery(
    api.requests.listAllRequests,
    isAdmin ? {} : "skip",
    { initialNumItems: 25 },
  );

  const {
    results: allTools,
    status: toolsStatus,
    loadMore: loadMoreTools,
  } = usePaginatedQuery(
    api.tools.listToolsPaginated,
    isAdmin ? {} : "skip",
    { initialNumItems: 10 },
  );

  const toggleTrustedLender = useMutation(api.users.toggleTrustedLender);
  const deleteTool = useMutation(api.tools.deleteTool);

  const [busyUserId, setBusyUserId] = useState<Id<"users"> | null>(null);
  const [busyToolId, setBusyToolId] = useState<Id<"tools"> | null>(null);

  const handleToggleTrusted = async (userId: Id<"users">) => {
    setBusyUserId(userId);
    try {
      const nextValue = await toggleTrustedLender({ userId });
      toast.success(
        `Trusted lender status updated to ${nextValue ? "Trusted" : "Standard"}.`,
      );
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to toggle trusted status.",
      );
    } finally {
      setBusyUserId(null);
    }
  };

  const handleDeleteListing = async (toolId: Id<"tools">) => {
    setBusyToolId(toolId);
    try {
      await deleteTool({ toolId });
      toast.success("Listing removed.");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to remove listing.",
      );
    } finally {
      setBusyToolId(null);
    }
  };

  if (isAuthLoading || (isAuthenticated && currentUser === undefined)) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] px-4 py-10">
        <div className="mx-auto max-w-5xl rounded-xl border border-[#E7E5E4] bg-[#FFFFFF] p-8 text-center text-sm text-[#57534E]">
          Checking permissions...
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] px-4 py-10">
        <div className="mx-auto max-w-xl rounded-xl border border-[#E7E5E4] bg-[#FFFFFF] p-8 text-center shadow-sm">
          <Badge className="bg-amber-50 text-[#D97706] hover:bg-amber-50">
            Access Denied
          </Badge>
          <h1 className="mt-3 text-xl font-semibold text-[#1C1917]">
            Admin Access Required
          </h1>
          <p className="mt-2 text-sm text-[#57534E]">
            You do not have permission to view this page. Only LendLoop
            administrators can inspect all requests and manage trusted lenders.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF8F5] px-4 py-8">
      <div className="mx-auto max-w-5xl space-y-10">
        <div>
          <h1 className="text-2xl font-bold text-[#1C1917]">Admin Console</h1>
          <p className="mt-1 text-sm text-[#57534E]">
            Inspect all platform borrow requests, manage trusted lenders, and
            moderate tool listings.
          </p>
        </div>

        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-[#1C1917]">
            Trusted Lenders
          </h2>
          {users === undefined ? (
            <div className="rounded-xl border border-[#E7E5E4] bg-[#FFFFFF] p-8 text-center text-sm text-[#57534E]">
              Loading users...
            </div>
          ) : users.length === 0 ? (
            <div className="rounded-xl border border-[#E7E5E4] bg-[#FFFFFF] p-8 text-center text-sm text-[#57534E]">
              No users found.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-[#E7E5E4] bg-[#FFFFFF] shadow-sm">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#E7E5E4] bg-[#FAF8F5] text-xs font-semibold uppercase text-[#57534E]">
                  <tr>
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E7E5E4]">
                  {users.map((user) => (
                    <tr key={user._id} className="hover:bg-[#FAF8F5]">
                      <td className="px-4 py-3 font-medium text-[#1C1917]">
                        {user.name}
                      </td>
                      <td className="px-4 py-3 text-xs text-[#57534E]">
                        {user.email}
                      </td>
                      <td className="px-4 py-3 text-xs capitalize text-[#57534E]">
                        {user.role}
                      </td>
                      <td className="px-4 py-3">
                        {user.isTrustedLender ? (
                          <Badge className="bg-[#15803D]/10 text-[#15803D] hover:bg-[#15803D]/10">
                            Trusted Lender
                          </Badge>
                        ) : (
                          <span className="text-xs text-[#78716C]">Standard</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          disabled={busyUserId === user._id}
                          onClick={() => handleToggleTrusted(user._id)}
                          className="rounded-lg border border-[#E7E5E4] bg-[#FAF8F5] px-3 py-1.5 text-xs font-medium text-[#1C1917] transition hover:border-[#15803D] hover:text-[#15803D] disabled:opacity-50"
                        >
                          {busyUserId === user._id
                            ? "Updating..."
                            : user.isTrustedLender
                              ? "Revoke Trusted"
                              : "Mark Trusted"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-[#1C1917]">
            All Borrow Requests
          </h2>
          {status === "LoadingFirstPage" ? (
            <div className="rounded-xl border border-[#E7E5E4] bg-[#FFFFFF] p-8 text-center text-sm text-[#57534E]">
              Loading all borrow requests...
            </div>
          ) : requests.length === 0 ? (
            <div className="rounded-xl border border-[#E7E5E4] bg-[#FFFFFF] p-8 text-center text-sm text-[#57534E]">
              No borrow requests found on the platform.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-[#E7E5E4] bg-[#FFFFFF] shadow-sm">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#E7E5E4] bg-[#FAF8F5] text-xs font-semibold uppercase text-[#57534E]">
                  <tr>
                    <th className="px-4 py-3">Tool</th>
                    <th className="px-4 py-3">Dates</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Owner</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E7E5E4]">
                  {[...requests]
                    .sort((a, b) => b.updatedAt - a.updatedAt)
                    .map((req) => (
                    <tr key={req._id} className="hover:bg-[#FAF8F5]">
                      <td className="px-4 py-3 font-medium text-[#1C1917]">
                        {(req as { toolName?: string }).toolName ?? req.toolId}
                      </td>
                      <td className="px-4 py-3 text-xs text-[#57534E]">
                        {formatDate(req.startDate)} → {formatDate(req.endDate)}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge variant="request" status={req.status} />
                      </td>
                      <td className="px-4 py-3 text-xs text-[#57534E]">
                        {userById.get(req.ownerId)?.name ?? req.ownerId}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {status === "CanLoadMore" && (
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => loadMore(25)}
                className="rounded-lg border border-[#E7E5E4] bg-[#FFFFFF] px-4 py-2 text-sm font-medium text-[#1C1917] hover:bg-[#FAF8F5]"
              >
                Load More Requests
              </button>
            </div>
          )}
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-[#1C1917]">
            Manage Listings
          </h2>
          {toolsStatus === "LoadingFirstPage" ? (
            <div className="rounded-xl border border-[#E7E5E4] bg-[#FFFFFF] p-8 text-center text-sm text-[#57534E]">
              Loading listings...
            </div>
          ) : allTools.length === 0 ? (
            <div className="rounded-xl border border-[#E7E5E4] bg-[#FFFFFF] p-8 text-center text-sm text-[#57534E]">
              No tool listings found.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-[#E7E5E4] bg-[#FFFFFF] shadow-sm">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#E7E5E4] bg-[#FAF8F5] text-xs font-semibold uppercase text-[#57534E]">
                  <tr>
                    <th className="px-4 py-3">Tool Name</th>
                    <th className="px-4 py-3">Owner</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Condition</th>
                    <th className="px-4 py-3">Availability</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E7E5E4]">
                  {allTools.map((tool) => {
                    const owner = userById.get(tool.ownerId);
                    return (
                      <tr key={tool._id} className="hover:bg-[#FAF8F5]">
                        <td className="px-4 py-3 font-medium text-[#1C1917]">
                          {tool.name}
                        </td>
                        <td className="px-4 py-3 text-xs text-[#57534E]">
                          {owner ? `${owner.name} (${owner.email})` : tool.ownerId}
                        </td>
                        <td className="px-4 py-3 text-xs text-[#57534E]">
                          {tool.category}
                        </td>
                        <td className="px-4 py-3 text-xs text-[#57534E]">
                          {CONDITION_LABELS[tool.condition]}
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge
                            variant="availability"
                            isAvailable={tool.isAvailable}
                          />
                        </td>
                        <td className="px-4 py-3 text-right">
                          <AlertDialog>
                            <AlertDialogTrigger
                              render={
                                <button
                                  type="button"
                                  disabled={busyToolId === tool._id}
                                  className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
                                >
                                  {busyToolId === tool._id
                                    ? "Removing..."
                                    : "Delete"}
                                </button>
                              }
                            />
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>
                                  Delete &ldquo;{tool.name}&rdquo;?
                                </AlertDialogTitle>
                                <AlertDialogDescription>
                                  This will permanently remove this tool listing
                                  from LendLoop. This action cannot be undone.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => handleDeleteListing(tool._id)}
                                  className="bg-red-600 text-white hover:bg-red-700"
                                >
                                  Delete Listing
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {toolsStatus === "CanLoadMore" && (
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => loadMoreTools(10)}
                className="rounded-lg border border-[#E7E5E4] bg-[#FFFFFF] px-4 py-2 text-sm font-medium text-[#1C1917] hover:bg-[#FAF8F5]"
              >
                Load More Listings
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
