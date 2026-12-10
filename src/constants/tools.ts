export const TOOL_CATEGORY_LIST = [
  "Power Tools",
  "Hand Tools",
  "Garden & Outdoor",
  "Ladders & Access",
  "Automotive",
  "Other",
] as const;

export const TOOL_CATEGORIES = ["All", ...TOOL_CATEGORY_LIST] as const;

export type ToolCondition = "new" | "good" | "fair";

export const TOOL_CONDITIONS: readonly ToolCondition[] = [
  "new",
  "good",
  "fair",
] as const;

export const CONDITION_LABELS: Record<ToolCondition, string> = {
  new: "New",
  good: "Good",
  fair: "Fair",
};
