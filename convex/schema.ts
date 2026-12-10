import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    clerkId: v.string(),
    email: v.string(),
    name: v.string(),
    imageUrl: v.optional(v.string()),
    role: v.union(v.literal("member"), v.literal("admin")),
    isTrustedLender: v.boolean(),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_clerkId", ["clerkId"]),

  tools: defineTable({
    ownerId: v.id("users"),
    name: v.string(),
    description: v.string(),
    category: v.string(),
    condition: v.union(v.literal("new"), v.literal("good"), v.literal("fair")),
    isAvailable: v.boolean(),
    imageUrl: v.optional(v.string()),
    imageStorageId: v.optional(v.id("_storage")),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_ownerId", ["ownerId"])
    .index("by_category", ["category"])
    .index("by_isAvailable", ["isAvailable"])
    .searchIndex("search_name", {
      searchField: "name",
      filterFields: ["category", "isAvailable"],
    }),

  borrowRequests: defineTable({
    toolId: v.id("tools"),
    requesterId: v.id("users"),
    ownerId: v.id("users"),
    status: v.union(
      v.literal("pending"),
      v.literal("approved"),
      v.literal("declined"),
      v.literal("returned"),
      v.literal("cancelled"),
    ),
    startDate: v.number(),
    endDate: v.number(),
    notes: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_ownerId_status", ["ownerId", "status"])
    .index("by_requesterId_status", ["requesterId", "status"])
    .index("by_toolId_status", ["toolId", "status"])
    .index("by_status_endDate", ["status", "endDate"]),

  automationLog: defineTable({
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
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_idempotencyKey", ["idempotencyKey"])
    .index("by_requestId", ["requestId"]),

  notifications: defineTable({
    userId: v.id("users"),
    title: v.string(),
    message: v.string(),
    requestId: v.optional(v.id("borrowRequests")),
    isRead: v.boolean(),
    createdAt: v.number(),
  }).index("by_userId_isRead", ["userId", "isRead"]),
});
