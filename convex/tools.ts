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
        imageUrl: tool.imageUrl,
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
    const tool = await ctx.db.get(args.toolId);
    if (!tool) return null;
    const owner = await ctx.db.get(tool.ownerId);
    return {
      ...tool,
      isTrustedLender: owner?.isTrustedLender ?? false,
    };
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
    imageStorageId: v.optional(v.id("_storage")),
  },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);

    const name = args.name.trim();
    const description = args.description.trim();
    const category = args.category.trim();
    if (!name || !description || !category) {
      throw new Error("Name, description, and category are required.");
    }

    let resolvedImageUrl = args.imageUrl?.trim() || undefined;
    if (args.imageStorageId) {
      const storageUrl = await ctx.storage.getUrl(args.imageStorageId);
      if (storageUrl) {
        resolvedImageUrl = storageUrl;
      }
    }

    const now = Date.now();
    return await ctx.db.insert("tools", {
      ownerId: user._id,
      name,
      description,
      category,
      condition: args.condition,
      isAvailable: true,
      imageUrl: resolvedImageUrl,
      imageStorageId: args.imageStorageId,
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
    imageStorageId: v.optional(v.id("_storage")),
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
    if (args.imageStorageId !== undefined) {
      patch.imageStorageId = args.imageStorageId;
      const storageUrl = await ctx.storage.getUrl(args.imageStorageId);
      if (storageUrl) {
        patch.imageUrl = storageUrl;
      }
    }

    await ctx.db.patch(args.toolId, patch);
    return args.toolId;
  },
});

/**
 * Generate a short-lived Convex File Storage upload URL for tool images.
 */
export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    await requireUser(ctx);
    return await ctx.storage.generateUploadUrl();
  },
});

const sortValidator = v.optional(
  v.union(v.literal("newest"), v.literal("name_asc"), v.literal("name_desc")),
);

/**
 * Paginated, searchable, sortable public catalog query (zero PII).
 */
export const listPublicToolsPaginated = query({
  args: {
    paginationOpts: paginationOptsValidator,
    category: v.optional(v.string()),
    search: v.optional(v.string()),
    sort: sortValidator,
  },
  handler: async (ctx, args) => {
    const search = args.search?.trim();
    const result = search
      ? await ctx.db
          .query("tools")
          .withSearchIndex("search_name", (q) => {
            const base = q.search("name", search).eq("isAvailable", true);
            return args.category ? base.eq("category", args.category) : base;
          })
          .paginate(args.paginationOpts)
      : await (args.category
          ? ctx.db
              .query("tools")
              .withIndex("by_category", (q) => q.eq("category", args.category!))
              .filter((q) => q.eq(q.field("isAvailable"), true))
          : ctx.db
              .query("tools")
              .withIndex("by_isAvailable", (q) => q.eq("isAvailable", true))
        )
          .order("desc")
          .paginate(args.paginationOpts);

    const page = result.page.map((tool) => ({
      _id: tool._id,
      name: tool.name,
      category: tool.category,
      imageUrl: tool.imageUrl,
    }));

    if (args.sort === "name_asc") {
      page.sort((a, b) => a.name.localeCompare(b.name));
    } else if (args.sort === "name_desc") {
      page.sort((a, b) => b.name.localeCompare(a.name));
    }

    return { ...result, page };
  },
});

/**
 * Paginated, searchable, sortable authenticated catalog query.
 */
export const listToolsPaginated = query({
  args: {
    paginationOpts: paginationOptsValidator,
    category: v.optional(v.string()),
    search: v.optional(v.string()),
    sort: sortValidator,
  },
  handler: async (ctx, args) => {
    await requireUser(ctx);
    const search = args.search?.trim();
    const result = search
      ? await ctx.db
          .query("tools")
          .withSearchIndex("search_name", (q) => {
            const base = q.search("name", search);
            return args.category ? base.eq("category", args.category) : base;
          })
          .paginate(args.paginationOpts)
      : await (args.category
          ? ctx.db
              .query("tools")
              .withIndex("by_category", (q) => q.eq("category", args.category!))
          : ctx.db.query("tools")
        )
          .order("desc")
          .paginate(args.paginationOpts);

    const page = [...result.page];
    if (args.sort === "name_asc") {
      page.sort((a, b) => a.name.localeCompare(b.name));
    } else if (args.sort === "name_desc") {
      page.sort((a, b) => b.name.localeCompare(a.name));
    }

    const ownerIds = [...new Set(page.map((t) => t.ownerId))];
    const owners = await Promise.all(ownerIds.map((id) => ctx.db.get(id)));
    const trustedByOwnerId = new Map(
      ownerIds.map((id, idx) => [
        id,
        owners[idx]?.isTrustedLender ?? false,
      ] as const),
    );

    return {
      ...result,
      page: page.map((tool) => ({
        ...tool,
        isTrustedLender: trustedByOwnerId.get(tool.ownerId) ?? false,
      })),
    };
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
