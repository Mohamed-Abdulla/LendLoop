"use client";

import { useState } from "react";
import { useConvexAuth, usePaginatedQuery } from "convex/react";
import { Search, Sparkles, Wrench } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ToolCard } from "@/components/ToolCard";
import { TOOL_CATEGORIES } from "@/constants/tools";
import { api } from "../../convex/_generated/api";

type SortOption = "newest" | "name_asc" | "name_desc";

const SORT_LABELS: Record<SortOption, string> = {
  newest: "Newest First",
  name_asc: "Name (A–Z)",
  name_desc: "Name (Z–A)",
};

export default function HomePage() {
  const { isAuthenticated, isLoading: authLoading } = useConvexAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [sort, setSort] = useState<SortOption>("newest");

  const queryArgs = {
    category: selectedCategory === "All" ? undefined : selectedCategory,
    search: searchQuery.trim() || undefined,
    sort,
  };

  const publicQuery = usePaginatedQuery(
    api.tools.listPublicToolsPaginated,
    !authLoading && !isAuthenticated ? queryArgs : "skip",
    { initialNumItems: 6 },
  );

  const authQuery = usePaginatedQuery(
    api.tools.listToolsPaginated,
    !authLoading && isAuthenticated ? queryArgs : "skip",
    { initialNumItems: 6 },
  );

  const activeQuery = isAuthenticated ? authQuery : publicQuery;
  const tools = activeQuery.results;
  const isLoading = authLoading || activeQuery.status === "LoadingFirstPage";

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-stone-900">
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {/* Compact 1-line neighborhood hero */}
        <section className="mb-6 flex flex-col gap-2 border-b border-[#E7E5E4] pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#15803D]/10 text-[#15803D]">
              <Wrench className="h-4 w-4" />
            </span>
            <h1 className="text-lg font-semibold tracking-tight text-stone-900 sm:text-xl">
              Neighborhood Tool Library
              <span className="ml-2 hidden font-normal text-stone-500 sm:inline">
                — Borrow what you need. Lend what you don&apos;t.
              </span>
            </h1>
          </div>
          {!authLoading && !isAuthenticated && (
            <span className="inline-flex items-center gap-1.5 self-start rounded-full border border-[#E7E5E4] bg-white px-3 py-1 text-xs font-medium text-stone-600 sm:self-auto">
              <Sparkles className="h-3.5 w-3.5 text-[#D97706]" />
              Sign in to request &amp; lend tools
            </span>
          )}
        </section>

        {/* Server-side search, sort, and category filter pills */}
        <section className="mb-6 flex flex-col gap-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <Input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search tools by name..."
                aria-label="Search tools"
                className="h-10! rounded-xl border-[#E7E5E4] bg-white pl-10 pr-4 text-sm text-stone-900 placeholder:text-stone-400 shadow-xs focus-visible:border-[#15803D] focus-visible:ring-[#15803D]/15"
              />
            </div>

            <Select
              value={sort}
              onValueChange={(value) => {
                if (value) setSort(value as SortOption);
              }}
            >
              <SelectTrigger
                aria-label="Sort tools"
                className="h-10! w-full rounded-xl border-[#E7E5E4] bg-white text-sm text-stone-700 shadow-xs sm:w-44"
              >
                <SelectValue>{SORT_LABELS[sort]}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest First</SelectItem>
                <SelectItem value="name_asc">Name (A–Z)</SelectItem>
                <SelectItem value="name_desc">Name (Z–A)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {TOOL_CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                    active
                      ? "bg-[#15803D] text-white shadow-xs"
                      : "border border-[#E7E5E4] bg-white text-stone-600 hover:border-stone-300 hover:text-stone-900"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </section>

        {/* 3-column tool grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="h-64 animate-pulse rounded-xl border border-[#E7E5E4] bg-white p-5">
                <div className="mb-4 h-24 rounded-lg bg-stone-100" />
                <div className="mb-3 h-4 w-24 rounded bg-stone-200" />
                <div className="mb-2 h-5 w-3/4 rounded bg-stone-200" />
                <div className="h-4 w-full rounded bg-stone-100" />
              </div>
            ))}
          </div>
        ) : tools.length === 0 ? (
          <div className="rounded-xl border border-[#E7E5E4] bg-white p-10 text-center">
            <p className="text-sm font-medium text-stone-800">No tools match your current filter.</p>
            <p className="mt-1 text-xs text-stone-500">Try clearing your search or selecting another category.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {tools.map((tool, index) => (
              <ToolCard key={tool._id} tool={tool} index={index} />
            ))}
          </div>
        )}

        {activeQuery.status === "CanLoadMore" && (
          <div className="mt-8 flex justify-center">
            <button
              type="button"
              onClick={() => activeQuery.loadMore(6)}
              className="rounded-xl border border-[#E7E5E4] bg-white px-5 py-2.5 text-sm font-medium text-stone-700 shadow-xs transition hover:border-stone-300 hover:text-stone-900"
            >
              Load More
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
