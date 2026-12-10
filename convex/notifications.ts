import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { requireUser } from "./lib/rbac";

export const listMyNotifications = query({
  args: {},
  handler: async (ctx) => {
    const user = await requireUser(ctx);
    return await ctx.db
      .query("notifications")
      .withIndex("by_userId_isRead", (q) => q.eq("userId", user._id))
      .order("desc")
      .take(30);
  },
});

export const markAsRead = mutation({
  args: { notificationId: v.id("notifications") },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const notification = await ctx.db.get(args.notificationId);
    if (!notification) {
      throw new Error("Notification not found.");
    }
    if (notification.userId !== user._id) {
      throw new Error("Forbidden: cannot modify another user's notification.");
    }
    await ctx.db.delete(args.notificationId);
    return { ok: true };
  },
});

export const markAllAsRead = mutation({
  args: {},
  handler: async (ctx) => {
    const user = await requireUser(ctx);
    const notifications = await ctx.db
      .query("notifications")
      .withIndex("by_userId_isRead", (q) => q.eq("userId", user._id))
      .collect();

    await Promise.all(
      notifications.map((n) => ctx.db.delete(n._id)),
    );
    return { count: notifications.length };
  },
});
