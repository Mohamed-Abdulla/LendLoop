"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, ShieldCheck, Wrench } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/StatusBadge";
import { CONDITION_LABELS, type ToolCondition } from "@/constants/tools";

export interface ToolCardItem {
  _id: string;
  name: string;
  category: string;
  isAvailable?: boolean;
  condition?: string;
  description?: string;
  imageUrl?: string;
  isTrustedLender?: boolean;
}

export function ToolCard({
  tool,
  index = 0,
}: {
  tool: ToolCardItem;
  index?: number;
}) {
  const isAvailable =
    typeof tool.isAvailable === "boolean" ? tool.isAvailable : true;
  const conditionLabel =
    tool.condition && tool.condition in CONDITION_LABELS
      ? CONDITION_LABELS[tool.condition as ToolCondition]
      : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, delay: Math.min(index * 0.04, 0.24) }}
      whileHover={{ y: -2 }}
      className="h-full"
    >
      <Link
        href={`/tools/${tool._id}`}
        className="group flex h-full flex-col overflow-hidden rounded-xl border border-[#E7E5E4] bg-white shadow-xs transition hover:border-[#15803D]/50 hover:shadow-sm"
      >
        {tool.imageUrl ? (
          <div className="aspect-[16/10] w-full overflow-hidden rounded-t-xl bg-stone-100">
            <img
              src={tool.imageUrl}
              alt={tool.name}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            />
          </div>
        ) : (
          <div className="flex h-24 w-full items-center justify-center rounded-t-xl border-b border-[#E7E5E4]/60 bg-gradient-to-br from-[#FAF8F5] via-stone-100/80 to-[#15803D]/5">
            <Wrench className="h-7 w-7 text-[#15803D]/45 transition-transform duration-200 group-hover:scale-105 group-hover:text-[#15803D]/70" />
          </div>
        )}

        <div className="flex flex-1 flex-col justify-between p-5">
          <div>
            <div className="mb-3 flex items-center justify-between gap-2">
              <Badge
                variant="secondary"
                className="rounded-md bg-stone-100 px-2.5 py-0.5 text-xs font-medium text-stone-700 hover:bg-stone-100"
              >
                {tool.category}
              </Badge>
              <StatusBadge variant="availability" isAvailable={isAvailable} />
            </div>

            <h2 className="text-base font-semibold text-stone-900 group-hover:text-[#15803D]">
              {tool.name}
            </h2>

            {tool.description && (
              <p className="mt-1.5 line-clamp-2 text-sm text-stone-600">
                {tool.description}
              </p>
            )}
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-[#E7E5E4] pt-3 text-xs text-stone-500">
            <div className="flex items-center gap-2">
              <span>
                {conditionLabel
                  ? `Condition: ${conditionLabel}`
                  : "Community tool"}
              </span>
              {tool.isTrustedLender && (
                <Badge
                  variant="outline"
                  className="gap-1 rounded-full border-[#D97706]/25 bg-[#D97706]/10 px-2 py-0 text-[11px] font-medium text-[#D97706]"
                >
                  <ShieldCheck className="h-3 w-3" />
                  Trusted Lender
                </Badge>
              )}
            </div>
            <span className="inline-flex items-center gap-1 font-medium text-[#15803D] transition-transform group-hover:translate-x-0.5">
              Details
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
