import { paginationOptsValidator } from "convex/server";
import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { requireOwnerOrAdmin, requireUser } from "./lib/rbac";

const toolConditionValidator = v.union(
  v.literal("new"),
  v.literal("good"),
  v.literal("fair"),
);

/**
 * Unauthenticated public catalog query.
 * Returns ONLY { _id, name, category } for available tools — zero PII.
 */
export const listPublicTools = query({
  args: {
    paginationOpts: paginationOptsValidator,
    category: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const baseQuery = args.category
      ? ctx.db
          .query("tools")
          .withIndex("by_category", (q) => q.eq("category", args.category!))
          .filter((q) => q.eq(q.field("isAvailable"), true))
      : ctx.db
          .query("tools")
          .withIndex("by_isAvailable", (q) => q.eq("isAvailable", true));

    const result = await baseQuery.order("desc").paginate(args.paginationOpts);

    return {
      ...result,
      page: result.page.map((tool) => ({
        _id: tool._id,
        name: tool.name,
        category: tool.category,
      })),
    };
  },
});

/**
 * Authenticated catalog query with full tool details and pagination.
 */
export const listTools = query({
  args: {
    paginationOpts: paginationOptsValidator,
    category: v.optional(v.string()),
    onlyAvailable: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    await requireUser(ctx);

    if (args.category) {
      const q = ctx.db
        .query("tools")
        .withIndex("by_category", (idx) => idx.eq("category", args.category!));
      const filtered = args.onlyAvailable
        ? q.filter((f) => f.eq(f.field("isAvailable"), true))
        : q;
      return await filtered.order("desc").paginate(args.paginationOpts);
    }

    if (args.onlyAvailable) {
      return await ctx.db
        .query("tools")
        .withIndex("by_isAvailable", (idx) => idx.eq("isAvailable", true))
        .order("desc")
        .paginate(args.paginationOpts);
    }

    return await ctx.db
      .query("tools")
      .order("desc")
      .paginate(args.paginationOpts);
  },
});

/**
 * Authenticated query for tools owned by the current user.
 */
export const listMyTools = query({
  args: {
    paginationOpts: paginationOptsValidator,
  },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    return await ctx.db
      .query("tools")
      .withIndex("by_ownerId", (q) => q.eq("ownerId", user._id))
      .order("desc")
      .paginate(args.paginationOpts);
  },
});

/**
 * Authenticated single-tool lookup.
 */
export const getTool = query({
  args: { toolId: v.id("tools") },
  handler: async (ctx, args) => {
    await requireUser(ctx);
    return await ctx.db.get(args.toolId);
  },
});

/**
 * Create a new tool listing owned by the authenticated user.
 */
export const createTool = mutation({
  args: {
    name: v.string(),
    description: v.string(),
    category: v.string(),
    condition: toolConditionValidator,
    imageUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);

    const name = args.name.trim();
    const description = args.description.trim();
    const category = args.category.trim();
    if (!name || !description || !category) {
      throw new Error("Name, description, and category are required.");
    }

    const now = Date.now();
    return await ctx.db.insert("tools", {
      ownerId: user._id,
      name,
      description,
      category,
      condition: args.condition,
      isAvailable: true,
      imageUrl: args.imageUrl?.trim() || undefined,
      createdAt: now,
      updatedAt: now,
    });
  },
});

/**
 * Update a tool listing (owner or admin only).
 */
export const updateTool = mutation({
  args: {
    toolId: v.id("tools"),
    name: v.optional(v.string()),
    description: v.optional(v.string()),
    category: v.optional(v.string()),
    condition: v.optional(toolConditionValidator),
    isAvailable: v.optional(v.boolean()),
    imageUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const tool = await ctx.db.get(args.toolId);
    if (!tool) {
      throw new Error("Tool not found.");
    }

    await requireOwnerOrAdmin(ctx, tool.ownerId);

    const patch: Partial<typeof tool> = {
      updatedAt: Date.now(),
    };

    if (args.name !== undefined) {
      const name = args.name.trim();
      if (!name) throw new Error("Tool name cannot be empty.");
      patch.name = name;
    }
    if (args.description !== undefined) {
      const description = args.description.trim();
      if (!description) throw new Error("Tool description cannot be empty.");
      patch.description = description;
    }
    if (args.category !== undefined) {
      const category = args.category.trim();
      if (!category) throw new Error("Tool category cannot be empty.");
      patch.category = category;
    }
    if (args.condition !== undefined) {
      patch.condition = args.condition;
    }
    if (args.isAvailable !== undefined) {
      patch.isAvailable = args.isAvailable;
    }
    if (args.imageUrl !== undefined) {
      patch.imageUrl = args.imageUrl.trim() || undefined;
    }

    await ctx.db.patch(args.toolId, patch);
    return args.toolId;
  },
});

/**
 * Delete a tool listing (owner or admin only).
 * Blocked if the tool has any active "approved" borrow request.
 */
export const deleteTool = mutation({
  args: {
    toolId: v.id("tools"),
  },
  handler: async (ctx, args) => {
    const tool = await ctx.db.get(args.toolId);
    if (!tool) {
      throw new Error("Tool not found.");
    }

    await requireOwnerOrAdmin(ctx, tool.ownerId);

    const activeLoan = await ctx.db
      .query("borrowRequests")
      .withIndex("by_toolId_status", (q) =>
        q.eq("toolId", args.toolId).eq("status", "approved"),
      )
      .first();

    if (activeLoan) {
      throw new Error("Cannot delete tool with an active approved loan.");
    }

    await ctx.db.delete(args.toolId);
    return args.toolId;
  },
});
