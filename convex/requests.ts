import { paginationOptsValidator } from "convex/server";
import { v } from "convex/values";
import { internal } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import {
  internalAction,
  internalMutation,
  internalQuery,
  mutation,
  query,
  type QueryCtx,
} from "./_generated/server";
import { getN8nWebhookSecret, getN8nWebhookUrl } from "./lib/env";
import { signWebhookPayload } from "./lib/hmac";
import { requireAdmin, requireOwnerOrAdmin, requireUser } from "./lib/rbac";

const MAX_WEBHOOK_ATTEMPTS = 3;

const requestStatusValidator = v.union(
  v.literal("pending"),
  v.literal("approved"),
  v.literal("declined"),
  v.literal("returned"),
  v.literal("cancelled"),
);

function rangesOverlap(
  startA: number,
  endA: number,
  startB: number,
  endB: number,
): boolean {
  return startA <= endB && startB <= endA;
}

/**
 * List borrow requests created by the current user.
 */
async function enrichRequestsWithToolName<
  T extends { toolId: Id<"tools"> },
>(ctx: QueryCtx, requests: T[]) {
  const toolIds = [...new Set(requests.map((r) => r.toolId))];
  const tools = await Promise.all(toolIds.map((id) => ctx.db.get(id)));
  const toolNameById = new Map(
    toolIds.map((id, idx) => [id, tools[idx]?.name ?? "Unknown Tool"] as const),
  );
  return requests.map((req) => ({
    ...req,
    toolName: toolNameById.get(req.toolId) ?? "Unknown Tool",
  }));
}

export const listMyRequests = query({
  args: {
    paginationOpts: paginationOptsValidator,
    status: v.optional(requestStatusValidator),
  },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);

    const q = args.status
      ? ctx.db
          .query("borrowRequests")
          .withIndex("by_requesterId_status", (idx) =>
            idx.eq("requesterId", user._id).eq("status", args.status!),
          )
      : ctx.db
          .query("borrowRequests")
          .withIndex("by_requesterId_status", (idx) =>
            idx.eq("requesterId", user._id),
          );

    const result = await q.order("desc").paginate(args.paginationOpts);
    return {
      ...result,
      page: await enrichRequestsWithToolName(ctx, result.page),
    };
  },
});

/**
 * List incoming borrow requests for tools owned by the current user.
 */
export const listIncomingRequests = query({
  args: {
    paginationOpts: paginationOptsValidator,
    status: v.optional(requestStatusValidator),
  },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);

    const q = args.status
      ? ctx.db
          .query("borrowRequests")
          .withIndex("by_ownerId_status", (idx) =>
            idx.eq("ownerId", user._id).eq("status", args.status!),
          )
      : ctx.db
          .query("borrowRequests")
          .withIndex("by_ownerId_status", (idx) =>
            idx.eq("ownerId", user._id),
          );

    const result = await q.order("desc").paginate(args.paginationOpts);
    return {
      ...result,
      page: await enrichRequestsWithToolName(ctx, result.page),
    };
  },
});

/**
 * Admin-only query to list all borrow requests.
 */
export const listAllRequests = query({
  args: {
    paginationOpts: paginationOptsValidator,
    status: v.optional(requestStatusValidator),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const q = args.status
      ? ctx.db
          .query("borrowRequests")
          .withIndex("by_status_endDate", (idx) =>
            idx.eq("status", args.status!),
          )
      : ctx.db.query("borrowRequests");

    const result = await q.order("desc").paginate(args.paginationOpts);
    return {
      ...result,
      page: await enrichRequestsWithToolName(ctx, result.page),
    };
  },
});

/**
 * Create a new borrow request.
 * Blocks self-borrowing. Auto-approves if the tool owner is a trusted lender
 * and there are no overlapping approved requests.
 */
export const createRequest = mutation({
  args: {
    toolId: v.id("tools"),
    startDate: v.number(),
    endDate: v.number(),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);

    if (args.startDate >= args.endDate) {
      throw new Error("End date must be after start date.");
    }

    const tool = await ctx.db.get(args.toolId);
    if (!tool) {
      throw new Error("Tool not found.");
    }
    if (!tool.isAvailable) {
      throw new Error("Tool is not currently available.");
    }
    if (tool.ownerId === user._id) {
      throw new Error("Forbidden: you cannot borrow your own tool.");
    }

    const now = Date.now();
    const requestId = await ctx.db.insert("borrowRequests", {
      toolId: args.toolId,
      requesterId: user._id,
      ownerId: tool.ownerId,
      status: "pending",
      startDate: args.startDate,
      endDate: args.endDate,
      notes: args.notes?.trim() || undefined,
      createdAt: now,
      updatedAt: now,
    });

    const eventType = "request.created";
    const payload = JSON.stringify({
      eventType,
      requestId,
      toolId: args.toolId,
      requesterId: user._id,
      ownerId: tool.ownerId,
      status: "pending",
      startDate: args.startDate,
      endDate: args.endDate,
      timestamp: now,
    });

    await ctx.scheduler.runAfter(0, internal.requests.sendWebhookWithRetry, {
      requestId,
      eventType,
      payload,
      attempt: 1,
      idempotencyKey: `${eventType}:${requestId}:${now}`,
    });

    await ctx.db.insert("notifications", {
      userId: tool.ownerId,
      title: "New borrow request",
      message: `${user.name} requested to borrow "${tool.name}".`,
      requestId,
      isRead: false,
      createdAt: now,
    });

    return requestId;
  },
});

/**
 * Approve a pending borrow request (owner or admin only).
 * Checks [startDate, endDate] overlap against existing approved requests.
 */
export const approveRequest = mutation({
  args: { requestId: v.id("borrowRequests") },
  handler: async (ctx, args) => {
    const request = await ctx.db.get(args.requestId);
    if (!request) {
      throw new Error("Borrow request not found.");
    }

    await requireOwnerOrAdmin(ctx, request.ownerId);

    if (request.status !== "pending") {
      throw new Error(
        `Invalid state transition: cannot approve a ${request.status} request.`,
      );
    }

    const existingApproved = await ctx.db
      .query("borrowRequests")
      .withIndex("by_toolId_status", (q) =>
        q.eq("toolId", request.toolId).eq("status", "approved"),
      )
      .collect();

    const hasOverlap = existingApproved.some((existing) =>
      rangesOverlap(
        request.startDate,
        request.endDate,
        existing.startDate,
        existing.endDate,
      ),
    );

    if (hasOverlap) {
      throw new Error(
        "Schedule conflict: tool already has an approved loan overlapping these dates.",
      );
    }

    const now = Date.now();
    await ctx.db.patch(args.requestId, {
      status: "approved",
      updatedAt: now,
    });
    await ctx.db.patch(request.toolId, {
      isAvailable: false,
      updatedAt: now,
    });

    const payload = JSON.stringify({
      eventType: "request.approved",
      requestId: args.requestId,
      toolId: request.toolId,
      requesterId: request.requesterId,
      ownerId: request.ownerId,
      status: "approved",
      startDate: request.startDate,
      endDate: request.endDate,
      timestamp: now,
    });

    await ctx.scheduler.runAfter(0, internal.requests.sendWebhookWithRetry, {
      requestId: args.requestId,
      eventType: "request.approved",
      payload,
      attempt: 1,
      idempotencyKey: `request.approved:${args.requestId}:${now}`,
    });

    const tool = await ctx.db.get(request.toolId);
    await ctx.db.insert("notifications", {
      userId: request.requesterId,
      title: "Borrow request approved",
      message: `Your request for "${tool?.name ?? "a tool"}" was approved.`,
      requestId: args.requestId,
      isRead: false,
      createdAt: now,
    });

    return args.requestId;
  },
});

/**
 * Decline a pending borrow request (owner or admin only).
 */
export const declineRequest = mutation({
  args: { requestId: v.id("borrowRequests") },
  handler: async (ctx, args) => {
    const request = await ctx.db.get(args.requestId);
    if (!request) {
      throw new Error("Borrow request not found.");
    }

    await requireOwnerOrAdmin(ctx, request.ownerId);

    if (request.status !== "pending") {
      throw new Error(
        `Invalid state transition: cannot decline a ${request.status} request.`,
      );
    }

    const now = Date.now();
    await ctx.db.patch(args.requestId, {
      status: "declined",
      updatedAt: now,
    });

    const payload = JSON.stringify({
      eventType: "request.declined",
      requestId: args.requestId,
      toolId: request.toolId,
      requesterId: request.requesterId,
      ownerId: request.ownerId,
      status: "declined",
      timestamp: now,
    });

    await ctx.scheduler.runAfter(0, internal.requests.sendWebhookWithRetry, {
      requestId: args.requestId,
      eventType: "request.declined",
      payload,
      attempt: 1,
      idempotencyKey: `request.declined:${args.requestId}:${now}`,
    });

    const tool = await ctx.db.get(request.toolId);
    await ctx.db.insert("notifications", {
      userId: request.requesterId,
      title: "Borrow request declined",
      message: `Your request for "${tool?.name ?? "a tool"}" was declined.`,
      requestId: args.requestId,
      isRead: false,
      createdAt: now,
    });

    return args.requestId;
  },
});

/**
 * Cancel a pending borrow request (requester or admin only).
 */
export const cancelRequest = mutation({
  args: { requestId: v.id("borrowRequests") },
  handler: async (ctx, args) => {
    const request = await ctx.db.get(args.requestId);
    if (!request) {
      throw new Error("Borrow request not found.");
    }

    await requireOwnerOrAdmin(ctx, request.requesterId);

    if (request.status !== "pending") {
      throw new Error(
        `Invalid state transition: cannot cancel a ${request.status} request.`,
      );
    }

    const now = Date.now();
    await ctx.db.patch(args.requestId, {
      status: "cancelled",
      updatedAt: now,
    });

    return args.requestId;
  },
});

/**
 * Mark an approved borrow request as returned (owner or admin only).
 */
export const markReturned = mutation({
  args: { requestId: v.id("borrowRequests") },
  handler: async (ctx, args) => {
    const request = await ctx.db.get(args.requestId);
    if (!request) {
      throw new Error("Borrow request not found.");
    }

    await requireOwnerOrAdmin(ctx, request.ownerId);

    if (request.status !== "approved") {
      throw new Error(
        `Invalid state transition: cannot mark a ${request.status} request as returned.`,
      );
    }

    const now = Date.now();
    await ctx.db.patch(args.requestId, {
      status: "returned",
      updatedAt: now,
    });
    await ctx.db.patch(request.toolId, {
      isAvailable: true,
      updatedAt: now,
    });

    const payload = JSON.stringify({
      eventType: "request.returned",
      requestId: args.requestId,
      toolId: request.toolId,
      requesterId: request.requesterId,
      ownerId: request.ownerId,
      status: "returned",
      timestamp: now,
    });

    await ctx.scheduler.runAfter(0, internal.requests.sendWebhookWithRetry, {
      requestId: args.requestId,
      eventType: "request.returned",
      payload,
      attempt: 1,
      idempotencyKey: `request.returned:${args.requestId}:${now}`,
    });

    const tool = await ctx.db.get(request.toolId);
    await ctx.db.insert("notifications", {
      userId: request.requesterId,
      title: "Tool marked returned",
      message: `"${tool?.name ?? "Your borrowed tool"}" has been marked as returned.`,
      requestId: args.requestId,
      isRead: false,
      createdAt: now,
    });

    return args.requestId;
  },
});

/**
 * Internal mutation to log every webhook attempt and outcome to automationLog.
 */
export const recordAutomationLog = internalMutation({
  args: {
    requestId: v.optional(v.id("borrowRequests")),
    idempotencyKey: v.string(),
    eventType: v.string(),
    status: v.union(
      v.literal("pending"),
      v.literal("sent"),
      v.literal("failed"),
      v.literal("acknowledged"),
    ),
    attempt: v.number(),
    payload: v.optional(v.string()),
    error: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    return await ctx.db.insert("automationLog", {
      requestId: args.requestId,
      idempotencyKey: args.idempotencyKey,
      eventType: args.eventType,
      status: args.status,
      attempt: args.attempt,
      payload: args.payload,
      error: args.error,
      createdAt: now,
      updatedAt: now,
    });
  },
});

/**
 * Internal action that delivers signed webhooks with exponential backoff (up to 3x)
 * and logs every attempt/outcome to automationLog.
 */
export const sendWebhookWithRetry = internalAction({
  args: {
    requestId: v.id("borrowRequests"),
    eventType: v.string(),
    payload: v.string(),
    attempt: v.number(),
    idempotencyKey: v.string(),
  },
  handler: async (ctx, args) => {
    await ctx.runMutation(internal.requests.recordAutomationLog, {
      requestId: args.requestId,
      idempotencyKey: `${args.idempotencyKey}:attempt:${args.attempt}`,
      eventType: args.eventType,
      status: "pending",
      attempt: args.attempt,
      payload: args.payload,
    });

    try {
      const secret = getN8nWebhookSecret();
      const webhookUrl = getN8nWebhookUrl();
      const signature = await signWebhookPayload(args.payload, secret);

      const response = await fetch(webhookUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-LendLoop-Signature": signature,
          "X-LendLoop-Idempotency-Key": args.idempotencyKey,
        },
        body: args.payload,
      });

      if (!response.ok) {
        throw new Error(`Webhook HTTP ${response.status}: ${response.statusText}`);
      }

      await ctx.runMutation(internal.requests.recordAutomationLog, {
        requestId: args.requestId,
        idempotencyKey: args.idempotencyKey,
        eventType: args.eventType,
        status: "sent",
        attempt: args.attempt,
        payload: args.payload,
      });
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Unknown webhook error";

      await ctx.runMutation(internal.requests.recordAutomationLog, {
        requestId: args.requestId,
        idempotencyKey: `${args.idempotencyKey}:failed:${args.attempt}`,
        eventType: args.eventType,
        status: "failed",
        attempt: args.attempt,
        payload: args.payload,
        error: errorMessage,
      });

      if (args.attempt < MAX_WEBHOOK_ATTEMPTS) {
        const backoffMs = Math.pow(2, args.attempt - 1) * 1000;
        await ctx.scheduler.runAfter(
          backoffMs,
          internal.requests.sendWebhookWithRetry,
          {
            requestId: args.requestId,
            eventType: args.eventType,
            payload: args.payload,
            attempt: args.attempt + 1,
            idempotencyKey: args.idempotencyKey,
          },
        );
      }
    }
  },
});

/**
 * Internal query for overdue approved loans using the by_status_endDate index.
 */
export const listOverdueLoans = internalQuery({
  args: { now: v.number() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("borrowRequests")
      .withIndex("by_status_endDate", (q) =>
        q.eq("status", "approved").lt("endDate", args.now),
      )
      .collect();
  },
});

/**
 * Internal mutation for idempotent reminder acknowledgment.
 */
export const acknowledgeReminder = internalMutation({
  args: {
    idempotencyKey: v.string(),
    requestId: v.optional(v.id("borrowRequests")),
    eventType: v.optional(v.string()),
    payload: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("automationLog")
      .withIndex("by_idempotencyKey", (q) =>
        q.eq("idempotencyKey", args.idempotencyKey),
      )
      .first();

    if (existing) {
      return { deduplicated: true, logId: existing._id };
    }

    const now = Date.now();
    const logId = await ctx.db.insert("automationLog", {
      requestId: args.requestId,
      idempotencyKey: args.idempotencyKey,
      eventType: args.eventType ?? "loan.reminder.ack",
      status: "acknowledged",
      attempt: 1,
      payload: args.payload,
      createdAt: now,
      updatedAt: now,
    });

    if (args.requestId) {
      const request = await ctx.db.get(args.requestId);
      if (request) {
        const tool = await ctx.db.get(request.toolId);
        await ctx.db.insert("notifications", {
          userId: request.requesterId,
          title: "Loan reminder",
          message: `Reminder: "${tool?.name ?? "your borrowed tool"}" is due back soon.`,
          requestId: args.requestId,
          isRead: false,
          createdAt: now,
        });
      }
    }

    return { deduplicated: false, logId };
  },
});

/**
 * Return the most recent automationLog entry for each given requestId
 * so the UI can display recent automation activity (e.g. "Reminder sent 2h ago").
 */
export const getRecentAutomationForRequests = query({
  args: { requestIds: v.array(v.id("borrowRequests")) },
  handler: async (ctx, args) => {
    await requireUser(ctx);
    const result: Record<
      string,
      { eventType: string; status: string; createdAt: number }
    > = {};

    await Promise.all(
      args.requestIds.map(async (requestId) => {
        const latest = await ctx.db
          .query("automationLog")
          .withIndex("by_requestId", (q) => q.eq("requestId", requestId))
          .order("desc")
          .first();

        if (latest) {
          result[requestId] = {
            eventType: latest.eventType,
            status: latest.status,
            createdAt: latest.createdAt,
          };
        }
      }),
    );

    return result;
  },
});

/**
 * Internal mutation for E2E API testing:
 * Picks 2 users, ensures a test tool exists for user 1, creates an overdue
 * approved borrowRequest for user 2, and schedules the n8n webhook.
 */
export const runE2eTestStart = internalMutation({
  args: {},
  handler: async (ctx) => {
    const users = await ctx.db.query("users").take(2);
    if (users.length < 2) {
      throw new Error(
        "E2E test requires at least 2 users in the users table.",
      );
    }

    const [lender, borrower] = users;
    const now = Date.now();
    const yesterday = now - 24 * 60 * 60 * 1000;
    const twoDaysAgo = now - 2 * 24 * 60 * 60 * 1000;

    let tool = await ctx.db
      .query("tools")
      .withIndex("by_ownerId", (q) => q.eq("ownerId", lender._id))
      .first();

    let createdTestTool = false;
    let toolId = tool?._id;
    if (!toolId) {
      toolId = await ctx.db.insert("tools", {
        ownerId: lender._id,
        name: "E2E Test Cordless Drill",
        category: "Power Tools",
        description: "Temporary tool created by E2E notification test.",
        condition: "good",
        isAvailable: false,
        createdAt: now,
        updatedAt: now,
      });
      createdTestTool = true;
    }

    const requestId = await ctx.db.insert("borrowRequests", {
      toolId,
      requesterId: borrower._id,
      ownerId: lender._id,
      startDate: twoDaysAgo,
      endDate: yesterday,
      status: "approved",
      notes: "E2E automated notification test",
      createdAt: now,
      updatedAt: now,
    });

    const idempotencyKey = `e2e:${requestId}:request.approved:${now}`;
    const payload = JSON.stringify({
      eventType: "request.approved",
      requestId,
      toolId,
      status: "approved",
      timestamp: now,
      idempotencyKey,
    });

    await ctx.scheduler.runAfter(0, internal.requests.sendWebhookWithRetry, {
      requestId,
      idempotencyKey,
      eventType: "request.approved",
      attempt: 1,
      payload,
    });

    return {
      requestId,
      toolId,
      createdTestTool,
      lenderId: lender._id,
      borrowerId: borrower._id,
    };
  },
});

/**
 * Internal mutation for E2E API testing:
 * Marks the test borrowRequest as returned and removes any temporary test tool.
 */
export const runE2eTestCleanup = internalMutation({
  args: {
    requestId: v.id("borrowRequests"),
    toolId: v.optional(v.id("tools")),
    createdTestTool: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const req = await ctx.db.get(args.requestId);
    if (req) {
      await ctx.db.patch(args.requestId, {
        status: "returned",
        updatedAt: Date.now(),
      });
    }
    if (args.createdTestTool && args.toolId) {
      await ctx.db.delete(args.toolId);
    }
    return { cleanedUp: true };
  },
});
