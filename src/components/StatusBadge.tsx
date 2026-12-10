import { CheckCircle2, Clock, XCircle, RotateCcw, Ban } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  REQUEST_STATUS_LABELS,
  REQUEST_STATUS_STYLES,
  type RequestStatus,
} from "@/constants/requests";

type StatusBadgeProps =
  | {
      variant: "availability";
      isAvailable: boolean;
      label?: string;
    }
  | {
      variant: "request";
      status: RequestStatus;
    };

export function StatusBadge(props: StatusBadgeProps) {
  if (props.variant === "availability") {
    const { isAvailable, label } = props;
    return (
      <Badge
        variant="outline"
        className={`gap-1 rounded-full border-transparent px-2.5 py-0.5 text-xs font-medium ${
          isAvailable
            ? "bg-[#15803D]/10 text-[#15803D]"
            : "bg-[#D97706]/10 text-[#D97706]"
        }`}
      >
        {isAvailable ? (
          <>
            <CheckCircle2 className="h-3 w-3" />
            {label ?? "Available"}
          </>
        ) : (
          <>
            <Clock className="h-3 w-3" />
            {label ?? "Unavailable"}
          </>
        )}
      </Badge>
    );
  }

  const { status } = props;
  const Icon =
    status === "approved"
      ? CheckCircle2
      : status === "pending"
        ? Clock
        : status === "declined"
          ? XCircle
          : status === "returned"
            ? RotateCcw
            : Ban;

  return (
    <Badge
      variant="outline"
      className={`gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${REQUEST_STATUS_STYLES[status]}`}
    >
      <Icon className="h-3 w-3" />
      {REQUEST_STATUS_LABELS[status]}
    </Badge>
  );
}
