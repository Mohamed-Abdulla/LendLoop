"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useMutation } from "convex/react";
import { AlertCircle, Calendar as CalendarIcon, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";

interface BorrowRequestFormProps {
  toolId: Id<"tools">;
  isAvailable: boolean;
}

function formatYyyyMmDd(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function BorrowRequestForm({
  toolId,
  isAvailable,
}: BorrowRequestFormProps) {
  const createRequest = useMutation(api.requests.createRequest);

  const [startDate, setStartDate] = useState<Date | undefined>(undefined);
  const [endDate, setEndDate] = useState<Date | undefined>(undefined);
  const [startOpen, setStartOpen] = useState(false);
  const [endOpen, setEndOpen] = useState(false);
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successId, setSuccessId] = useState<string | null>(null);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccessId(null);

    if (!startDate || !endDate) {
      const msg = "Please select both a start date and an end date.";
      setError(msg);
      toast.error(msg);
      return;
    }

    const startStr = formatYyyyMmDd(startDate);
    const endStr = formatYyyyMmDd(endDate);
    const startMs = new Date(`${startStr}T00:00:00`).getTime();
    const endMs = new Date(`${endStr}T23:59:59`).getTime();

    if (Number.isNaN(startMs) || Number.isNaN(endMs) || startMs >= endMs) {
      const msg = "End date must be on or after the start date.";
      setError(msg);
      toast.error(msg);
      return;
    }

    setSubmitting(true);
    try {
      const requestId = await createRequest({
        toolId,
        startDate: startMs,
        endDate: endMs,
        notes: notes.trim() ? notes.trim() : undefined,
      });
      setSuccessId(String(requestId));
      setNotes("");
      toast.success("Borrow request submitted!");
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Failed to submit borrow request.";
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="rounded-xl border border-[#E7E5E4] bg-white p-6 shadow-xs">
      <div className="mb-4 flex items-center gap-2">
        <CalendarIcon className="h-4 w-4 text-[#15803D]" />
        <h2 className="text-base font-semibold text-stone-900">
          Request to Borrow
        </h2>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3.5 text-sm text-red-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
          <span>{error}</span>
        </div>
      )}

      {successId && (
        <div
          role="status"
          className="mb-4 flex items-start gap-2.5 rounded-lg border border-[#15803D]/30 bg-[#15803D]/10 p-3.5 text-sm text-[#15803D]"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <p className="font-medium">Borrow request submitted!</p>
            <p className="mt-0.5 text-xs text-stone-700">
              You can track its status on your{" "}
              <Link
                href="/requests"
                className="font-medium text-[#15803D] underline"
              >
                Requests
              </Link>{" "}
              page.
            </p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-stone-700">
              Start date
            </label>
            <Popover open={startOpen} onOpenChange={setStartOpen}>
              <PopoverTrigger
                type="button"
                disabled={!isAvailable || submitting}
                className="flex h-10 w-full items-center justify-between rounded-lg border border-[#E7E5E4] bg-white px-3 py-2 text-left text-sm text-stone-900 shadow-xs transition hover:border-stone-300 focus:border-[#15803D] focus:outline-none focus:ring-2 focus:ring-[#15803D]/15 disabled:cursor-not-allowed disabled:bg-stone-50 disabled:text-stone-400"
              >
                <span className={startDate ? "text-stone-900" : "text-stone-400"}>
                  {startDate ? formatYyyyMmDd(startDate) : "Select start date"}
                </span>
                <CalendarIcon className="h-4 w-4 text-stone-400" />
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={startDate}
                  onSelect={(date) => {
                    setStartDate(date);
                    if (date && endDate && endDate < date) {
                      setEndDate(undefined);
                    }
                    setStartOpen(false);
                  }}
                  disabled={(date) => date < today}
                />
              </PopoverContent>
            </Popover>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-stone-700">
              End date
            </label>
            <Popover open={endOpen} onOpenChange={setEndOpen}>
              <PopoverTrigger
                type="button"
                disabled={!isAvailable || submitting}
                className="flex h-10 w-full items-center justify-between rounded-lg border border-[#E7E5E4] bg-white px-3 py-2 text-left text-sm text-stone-900 shadow-xs transition hover:border-stone-300 focus:border-[#15803D] focus:outline-none focus:ring-2 focus:ring-[#15803D]/15 disabled:cursor-not-allowed disabled:bg-stone-50 disabled:text-stone-400"
              >
                <span className={endDate ? "text-stone-900" : "text-stone-400"}>
                  {endDate ? formatYyyyMmDd(endDate) : "Select end date"}
                </span>
                <CalendarIcon className="h-4 w-4 text-stone-400" />
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={endDate}
                  onSelect={(date) => {
                    setEndDate(date);
                    setEndOpen(false);
                  }}
                  disabled={(date) => date < (startDate ?? today)}
                />
              </PopoverContent>
            </Popover>
          </div>
        </div>

        <div>
          <label
            htmlFor="notes"
            className="mb-1.5 block text-xs font-medium text-stone-700"
          >
            Notes for the owner (optional)
          </label>
          <textarea
            id="notes"
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Share what project you're working on or preferred pickup time..."
            disabled={!isAvailable || submitting}
            className="w-full rounded-lg border border-[#E7E5E4] bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-[#15803D] focus:outline-none focus:ring-2 focus:ring-[#15803D]/15 disabled:bg-stone-50 disabled:text-stone-400"
          />
        </div>

        <button
          type="submit"
          disabled={!isAvailable || submitting}
          className="inline-flex w-full items-center justify-center rounded-xl bg-[#15803D] px-5 py-2.5 text-sm font-medium text-white shadow-xs transition hover:bg-[#166534] disabled:cursor-not-allowed disabled:bg-stone-300 disabled:text-stone-500 sm:w-auto"
        >
          {submitting
            ? "Submitting request..."
            : isAvailable
              ? "Send Borrow Request"
              : "Unavailable for borrowing"}
        </button>
      </form>
    </section>
  );
}
