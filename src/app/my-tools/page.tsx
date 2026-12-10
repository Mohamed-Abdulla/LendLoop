"use client";

import { useState } from "react";
import { useMutation, usePaginatedQuery, useQuery } from "convex/react";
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
import { ToolFormModal, type ToolFormValues } from "@/components/ToolFormModal";
import { CONDITION_LABELS } from "@/constants/tools";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";

const INITIAL_FORM: ToolFormValues = {
  name: "",
  description: "",
  category: "",
  condition: "good",
  imageUrl: "",
};

export default function MyToolsPage() {
  const currentUser = useQuery(api.users.getCurrentUser);
  const {
    results: tools,
    status,
    loadMore,
  } = usePaginatedQuery(api.tools.listMyTools, currentUser ? {} : "skip", { initialNumItems: 20 });

  const createTool = useMutation(api.tools.createTool);
  const updateTool = useMutation(api.tools.updateTool);
  const deleteTool = useMutation(api.tools.deleteTool);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<Id<"tools"> | null>(null);
  const [initialForm, setInitialForm] = useState<ToolFormValues>(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [busyId, setBusyId] = useState<Id<"tools"> | null>(null);

  const openCreateForm = () => {
    setEditingId(null);
    setInitialForm(INITIAL_FORM);
    setShowForm(true);
  };

  const openEditForm = (tool: (typeof tools)[number]) => {
    setEditingId(tool._id);
    setInitialForm({
      name: tool.name,
      description: tool.description,
      category: tool.category,
      condition: tool.condition,
      imageUrl: tool.imageUrl ?? "",
    });
    setShowForm(true);
  };

  const handleSubmit = async (values: ToolFormValues) => {
    setSubmitting(true);
    try {
      if (editingId) {
        await updateTool({
          toolId: editingId,
          name: values.name,
          description: values.description,
          category: values.category,
          condition: values.condition,
          imageUrl: values.imageUrl,
          imageStorageId: values.imageStorageId,
        });
        toast.success("Tool updated.");
      } else {
        await createTool({
          name: values.name,
          description: values.description,
          category: values.category,
          condition: values.condition,
          imageUrl: values.imageUrl || undefined,
          imageStorageId: values.imageStorageId,
        });
        toast.success("Tool created.");
      }
      setShowForm(false);
      setEditingId(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save tool.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleAvailability = async (toolId: Id<"tools">, currentAvailable: boolean) => {
    setBusyId(toolId);
    try {
      await updateTool({ toolId, isAvailable: !currentAvailable });
      toast.success(!currentAvailable ? "Tool marked as available." : "Tool marked as unavailable.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update availability.");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (toolId: Id<"tools">) => {
    setBusyId(toolId);
    try {
      await deleteTool({ toolId });
      toast.success("Tool deleted.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete tool.");
    } finally {
      setBusyId(null);
    }
  };

  if (currentUser === undefined) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] px-4 py-10">
        <div className="mx-auto max-w-5xl rounded-xl border border-[#E7E5E4] bg-[#FFFFFF] p-8 text-center text-sm text-[#57534E]">
          Loading your tools...
        </div>
      </div>
    );
  }

  if (currentUser === null) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] px-4 py-10">
        <div className="mx-auto max-w-5xl rounded-xl border border-[#E7E5E4] bg-[#FFFFFF] p-8 text-center">
          <h1 className="text-xl font-semibold text-[#1C1917]">My Tools</h1>
          <p className="mt-2 text-sm text-[#57534E]">Please sign in to list and manage your tools.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF8F5] px-4 py-8">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#1C1917]">My Tools</h1>
            <p className="mt-1 text-sm text-[#57534E]">Manage the tools you share with your neighborhood.</p>
          </div>
          <button
            type="button"
            onClick={openCreateForm}
            className="rounded-lg bg-[#15803D] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#166534]"
          >
            + Add Tool
          </button>
        </div>

        {showForm && (
          <ToolFormModal
            key={editingId ?? "new"}
            isEditing={Boolean(editingId)}
            initialValues={initialForm}
            submitting={submitting}
            onSubmit={handleSubmit}
            onCancel={() => {
              setShowForm(false);
              setEditingId(null);
            }}
          />
        )}

        {status === "LoadingFirstPage" ? (
          <div className="rounded-xl border border-[#E7E5E4] bg-[#FFFFFF] p-8 text-center text-sm text-[#57534E]">
            Loading your tool listings...
          </div>
        ) : tools.length === 0 ? (
          <div className="rounded-xl border border-[#E7E5E4] bg-[#FFFFFF] p-8 text-center">
            <p className="text-sm text-[#57534E]">You haven&apos;t listed any tools yet.</p>
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={openCreateForm}
                className="rounded-lg bg-[#15803D] px-4 py-2 text-sm font-medium text-white hover:bg-[#166534]"
              >
                List Your First Tool
              </button>
            </div>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {tools.map((tool) => (
              <div
                key={tool._id}
                className="flex flex-col justify-between rounded-xl border border-[#E7E5E4] bg-[#FFFFFF] p-5 shadow-sm"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-base font-semibold text-[#1C1917]">{tool.name}</h3>
                      <p className="text-xs text-[#78716C]">
                        {tool.category} · Condition: {CONDITION_LABELS[tool.condition]}
                      </p>
                    </div>
                    <StatusBadge variant="availability" isAvailable={tool.isAvailable} />
                  </div>
                  <p className="mt-3 line-clamp-2 text-sm text-[#44403C]">{tool.description}</p>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#E7E5E4] pt-3">
                  <button
                    type="button"
                    disabled={busyId === tool._id}
                    onClick={() => handleToggleAvailability(tool._id, tool.isAvailable)}
                    className="rounded-lg border border-[#E7E5E4] bg-[#FAF8F5] px-3 py-1.5 text-xs font-medium text-[#1C1917] transition hover:bg-[#F5F5F4] disabled:opacity-50"
                  >
                    {tool.isAvailable ? "Mark Unavailable" : "Mark Available"}
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={busyId === tool._id}
                      onClick={() => openEditForm(tool)}
                      className="rounded-lg border border-[#E7E5E4] px-3 py-1.5 text-xs font-medium text-[#44403C] hover:bg-[#FAF8F5] disabled:opacity-50"
                    >
                      Edit
                    </button>
                    <AlertDialog>
                      <AlertDialogTrigger
                        render={
                          <button
                            type="button"
                            disabled={busyId === tool._id}
                            className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
                          >
                            Delete
                          </button>
                        }
                      />
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>
                            Delete &ldquo;{tool.name}&rdquo;?
                          </AlertDialogTitle>
                          <AlertDialogDescription>
                            This will permanently remove this tool from your
                            listings. This action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleDelete(tool._id)}
                            className="bg-red-600 text-white hover:bg-red-700"
                          >
                            Delete Tool
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {status === "CanLoadMore" && (
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => loadMore(20)}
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
