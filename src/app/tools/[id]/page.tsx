"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { SignInButton } from "@clerk/nextjs";
import { useConvexAuth, useQuery } from "convex/react";
import { ArrowLeft, ShieldCheck, Wrench } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { BorrowRequestForm } from "@/components/BorrowRequestForm";
import { StatusBadge } from "@/components/StatusBadge";
import { CONDITION_LABELS, type ToolCondition } from "@/constants/tools";
import { api } from "../../../../convex/_generated/api";
import type { Id } from "../../../../convex/_generated/dataModel";

export default function ToolDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FAF8F5] text-stone-900">
          <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
            <div className="h-64 animate-pulse rounded-xl border border-[#E7E5E4] bg-white p-6" />
          </main>
        </div>
      }
    >
      <ToolDetailContent />
    </Suspense>
  );
}

function ToolDetailContent() {
  const params = useParams<{ id: string }>();
  const toolId = params.id as Id<"tools">;

  const { isAuthenticated, isLoading: authLoading } = useConvexAuth();
  const currentUser = useQuery(
    api.users.getCurrentUser,
    !authLoading && isAuthenticated ? {} : "skip",
  );
  const tool = useQuery(
    api.tools.getTool,
    !authLoading && isAuthenticated && toolId ? { toolId } : "skip",
  );

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-stone-900">
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <div className="sticky top-16 z-20 -mx-4 mb-4 border-b border-[#E7E5E4]/60 bg-[#FAF8F5]/95 px-4 py-2.5 backdrop-blur-sm">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 transition hover:text-[#15803D]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to tool catalog
          </Link>
        </div>

        {authLoading ? (
          <div className="h-64 animate-pulse rounded-xl border border-[#E7E5E4] bg-white p-6" />
        ) : !isAuthenticated ? (
          <div className="rounded-xl border border-[#E7E5E4] bg-white p-8 text-center shadow-xs">
            <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-[#15803D]/10 text-[#15803D]">
              <Wrench className="h-5 w-5" />
            </div>
            <h1 className="text-lg font-semibold text-stone-900">
              Sign in to view tool details &amp; borrow
            </h1>
            <p className="mt-1.5 text-sm text-stone-600">
              Join your neighborhood tool library to see full descriptions and
              request dates.
            </p>
            <div className="mt-5">
              <SignInButton mode="modal">
                <button
                  type="button"
                  className="rounded-xl bg-[#15803D] px-5 py-2.5 text-sm font-medium text-white shadow-xs transition hover:bg-[#166534]"
                >
                  Sign in
                </button>
              </SignInButton>
            </div>
          </div>
        ) : tool === undefined ? (
          <div className="h-64 animate-pulse rounded-xl border border-[#E7E5E4] bg-white p-6" />
        ) : tool === null ? (
          <div className="rounded-xl border border-[#E7E5E4] bg-white p-8 text-center shadow-xs">
            <h1 className="text-lg font-semibold text-stone-900">
              Tool not found
            </h1>
            <p className="mt-1 text-sm text-stone-600">
              This tool may have been removed by its owner.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            <section className="rounded-xl border border-[#E7E5E4] bg-white p-6 shadow-xs">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-stone-100 px-2.5 py-1 text-xs font-medium text-stone-700">
                    {tool.category}
                  </span>
                  <span className="rounded-md border border-[#E7E5E4] px-2.5 py-1 text-xs font-medium text-stone-600">
                    Condition:{" "}
                    {CONDITION_LABELS[tool.condition as ToolCondition] ??
                      tool.condition}
                  </span>
                  {tool.isTrustedLender && (
                    <Badge
                      variant="outline"
                      className="gap-1 rounded-full border-[#D97706]/25 bg-[#D97706]/10 px-2.5 py-0.5 text-xs font-medium text-[#D97706]"
                    >
                      <ShieldCheck className="h-3 w-3" />
                      Trusted Lender
                    </Badge>
                  )}
                </div>

                <StatusBadge
                  variant="availability"
                  isAvailable={tool.isAvailable}
                  label={
                    tool.isAvailable
                      ? "Available to borrow"
                      : "Currently unavailable"
                  }
                />
              </div>

              <h1 className="text-2xl font-semibold tracking-tight text-stone-900">
                {tool.name}
              </h1>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-stone-600">
                {tool.description}
              </p>
            </section>

            {currentUser?._id === tool.ownerId ? (
              <section className="rounded-xl border border-[#E7E5E4] bg-white p-6 shadow-xs">
                <p className="text-sm font-medium text-stone-800">
                  This is your listing — manage it in{" "}
                  <Link
                    href="/my-tools"
                    className="font-semibold text-[#15803D] underline hover:text-[#166534]"
                  >
                    My Tools
                  </Link>
                  .
                </p>
              </section>
            ) : (
              <BorrowRequestForm
                toolId={tool._id}
                isAvailable={tool.isAvailable}
              />
            )}
          </div>
        )}
      </main>
    </div>
  );
}
