"use client";

import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { Bell, CheckCheck } from "lucide-react";
import { api } from "../../convex/_generated/api";
import { Badge } from "@/components/ui/badge";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const notifications = useQuery(api.notifications.listMyNotifications);
  const markAsRead = useMutation(api.notifications.markAsRead);
  const markAllAsRead = useMutation(api.notifications.markAllAsRead);

  const unreadCount = notifications?.filter((n) => !n.isRead).length ?? 0;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        type="button"
        aria-label="Notifications"
        className="relative inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#E7E5E4] bg-[#FFFFFF] text-[#57534E] transition-colors hover:border-[#15803D] hover:text-[#15803D]"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <Badge className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#D97706] px-1 text-[10px] font-semibold text-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </Badge>
        )}
      </PopoverTrigger>
      <PopoverContent
        align="end"
        className="w-80 border-[#E7E5E4] bg-[#FFFFFF] p-0 shadow-lg"
      >
        <div className="flex items-center justify-between border-b border-[#E7E5E4] px-4 py-3">
          <span className="font-heading text-sm font-semibold text-[#1C1917]">
            Notifications
          </span>
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={() => void markAllAsRead()}
              className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-[#15803D] hover:underline"
            >
              <CheckCheck className="h-3.5 w-3.5" />
              Clear all
            </button>
          )}
        </div>
        <div className="max-h-80 overflow-y-auto divide-y divide-[#E7E5E4]">
          {!notifications || notifications.length === 0 ? (
            <div className="px-4 py-8 text-center text-xs text-[#57534E]">
              You&apos;re all caught up!
            </div>
          ) : (
            notifications.map((item) => (
              <button
                key={item._id}
                type="button"
                onClick={() => {
                  if (!item.isRead) {
                    void markAsRead({ notificationId: item._id });
                  }
                }}
                className={`w-full cursor-pointer px-4 py-3 text-left transition-colors hover:bg-[#FAF8F5] ${
                  item.isRead ? "opacity-70" : "bg-[#15803D]/[0.03]"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-semibold text-[#1C1917]">
                    {item.title}
                  </p>
                  {!item.isRead && (
                    <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#15803D]" />
                  )}
                </div>
                <p className="mt-0.5 text-xs text-[#57534E]">{item.message}</p>
              </button>
            ))
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
