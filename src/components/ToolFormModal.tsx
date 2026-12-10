"use client";

import { useState } from "react";
import { useMutation } from "convex/react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  CONDITION_LABELS,
  TOOL_CATEGORY_LIST,
  TOOL_CONDITIONS,
  type ToolCondition,
} from "@/constants/tools";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";

export interface ToolFormValues {
  name: string;
  description: string;
  category: string;
  condition: ToolCondition;
  imageUrl: string;
  imageStorageId?: Id<"_storage">;
}

interface ToolFormModalProps {
  isEditing: boolean;
  initialValues: ToolFormValues;
  submitting: boolean;
  onSubmit: (values: ToolFormValues) => Promise<void>;
  onCancel: () => void;
}

export function ToolFormModal({
  isEditing,
  initialValues,
  submitting,
  onSubmit,
  onCancel,
}: ToolFormModalProps) {
  const [form, setForm] = useState<ToolFormValues>(initialValues);
  const [previewUrl, setPreviewUrl] = useState<string>(
    initialValues.imageUrl || "",
  );
  const [uploading, setUploading] = useState(false);
  const generateUploadUrl = useMutation(api.tools.generateUploadUrl);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const uploadUrl = await generateUploadUrl({});
      const res = await fetch(uploadUrl, {
        method: "POST",
        headers: { "Content-Type": file.type },
        body: file,
      });
      if (!res.ok) {
        throw new Error("Upload failed.");
      }
      const { storageId } = (await res.json()) as {
        storageId: Id<"_storage">;
      };
      setForm((prev) => ({ ...prev, imageStorageId: storageId }));
      setPreviewUrl(URL.createObjectURL(file));
      toast.success("Photo uploaded.");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to upload photo.",
      );
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit(form);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-xl border border-[#E7E5E4] bg-[#FFFFFF] p-6 shadow-sm"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-[#1C1917]">
          {isEditing ? "Edit Tool" : "Add a New Tool"}
        </h2>
        <button
          type="button"
          onClick={onCancel}
          className="text-sm text-[#57534E] hover:text-[#1C1917]"
        >
          Cancel
        </button>
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium text-[#44403C]">
          Tool Name *
        </label>
        <Input
          type="text"
          required
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          placeholder="e.g. DeWalt 20V Cordless Drill"
          className="border-[#E7E5E4] bg-[#FAF8F5] text-[#1C1917] focus-visible:ring-[#15803D]"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">

        <div>
          <label className="mb-1 block text-xs font-medium text-[#44403C]">
            Category *
          </label>
          <Select
            value={form.category}
            onValueChange={(value) =>
              setForm({ ...form, category: value ?? "" })
            }
          >
            <SelectTrigger className="border-[#E7E5E4] bg-[#FAF8F5] text-[#1C1917] focus:ring-[#15803D]">
              <SelectValue placeholder="Select a category" />
            </SelectTrigger>
            <SelectContent>
              {TOOL_CATEGORY_LIST.map((cat) => (
                <SelectItem key={cat} value={cat}>
                  {cat}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-[#44403C]">
            Condition *
          </label>
          <Select
            value={form.condition}
            onValueChange={(value) =>
              setForm({
                ...form,
                condition: value as ToolCondition,
              })
            }
          >
            <SelectTrigger className="border-[#E7E5E4] bg-[#FAF8F5] text-[#1C1917] focus:ring-[#15803D]">
              <SelectValue placeholder="Select condition" />
            </SelectTrigger>
            <SelectContent>
              {TOOL_CONDITIONS.map((cond) => (
                <SelectItem key={cond} value={cond}>
                  {CONDITION_LABELS[cond]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

      </div>

      <div>
        <label className="mb-1 block text-xs font-medium text-[#44403C]">
          Tool Photo (optional)
        </label>
        <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#E7E5E4] bg-[#FAF8F5] p-4 text-center transition hover:border-[#15803D]/50 hover:bg-[#F5F5F4]">
          <input
            type="file"
            accept="image/*"
            disabled={uploading}
            onChange={handleFileChange}
            className="hidden"
          />
          {previewUrl ? (
            <div className="w-full space-y-2">
              <img
                src={previewUrl}
                alt="Tool preview"
                className="h-40 w-full rounded-lg object-cover"
              />
              <span className="inline-block text-xs font-medium text-[#15803D]">
                {uploading ? "Uploading photo..." : "Choose or replace photo"}
              </span>
            </div>
          ) : (
            <div className="space-y-1 py-2">
              <p className="text-sm font-medium text-[#1C1917]">
                {uploading ? "Uploading photo..." : "Choose or replace photo"}
              </p>
              <p className="text-xs text-[#78716C]">
                PNG, JPG, or WebP up to 5MB
              </p>
            </div>
          )}
        </label>
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium text-[#44403C]">
          Description *
        </label>
        <textarea
          required
          rows={3}
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          placeholder="Include specs, included accessories, or pickup notes."
          className="w-full rounded-lg border border-[#E7E5E4] bg-[#FAF8F5] px-3 py-2 text-sm text-[#1C1917] focus:border-[#15803D] focus:outline-none"
        />
      </div>

      <div className="flex justify-end gap-2">
        <button
          type="submit"
          disabled={submitting || uploading || !form.category}
          className="rounded-lg bg-[#15803D] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#166534] disabled:opacity-50"
        >
          {submitting
            ? "Saving..."
            : isEditing
              ? "Save Changes"
              : "Create Tool"}
        </button>
      </div>
    </form>
  );
}
