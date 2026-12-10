export type RequestStatus =
  | "pending"
  | "approved"
  | "declined"
  | "returned"
  | "cancelled";

export const REQUEST_STATUS_LABELS: Record<RequestStatus, string> = {
  pending: "Pending",
  approved: "Approved",
  declined: "Declined",
  returned: "Returned",
  cancelled: "Cancelled",
};

export const REQUEST_STATUS_STYLES: Record<RequestStatus, string> = {
  pending: "bg-[#D97706]/10 text-[#D97706] border-[#D97706]/20",
  approved: "bg-[#15803D]/10 text-[#15803D] border-[#15803D]/20",
  declined: "bg-red-50 text-red-700 border-red-200",
  returned: "bg-stone-100 text-stone-700 border-[#E7E5E4]",
  cancelled: "bg-stone-100 text-stone-500 border-[#E7E5E4]",
};
