import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getAdminEmails } from "./lib/env";
import { requireAdmin } from "./lib/rbac";

function isClerkAdmin(identity: Record<string, unknown>, email: string): boolean {
  const metadata =
    (identity.publicMetadata as Record<string, unknown> | undefined) ??
    (identity.public_metadata as Record<string, unknown> | undefined);

  if (metadata?.role === "admin") {
    return true;
  }

  const adminEmails = getAdminEmails();
  return email.length > 0 && adminEmails.includes(email.toLowerCase());
}

export const syncUser = mutation({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Unauthorized: authentication required.");
    }

    const email = (identity.email ?? "").trim().toLowerCase();
    const name =
      identity.name ??
      ([identity.givenName, identity.familyName].filter(Boolean).join(" ") ||
        email ||
        "LendLoop Member");
    const role = isClerkAdmin(identity as unknown as Record<string, unknown>, email)
      ? ("admin" as const)
      : ("member" as const);
    const now = Date.now();

    const existing = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, {
        email,
        name,
        imageUrl: identity.pictureUrl,
        role,
        updatedAt: now,
      });
      return existing._id;
    }

    return await ctx.db.insert("users", {
      clerkId: identity.subject,
      email,
      name,
      imageUrl: identity.pictureUrl,
      role,
      isTrustedLender: false,
      createdAt: now,
      updatedAt: now,
    });
  },
});

export const toggleTrustedLender = mutation({
  args: {
    userId: v.id("users"),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const target = await ctx.db.get(args.userId);
    if (!target) {
      throw new Error("User not found.");
    }

    const nextValue = !target.isTrustedLender;
    await ctx.db.patch(args.userId, {
      isTrustedLender: nextValue,
      updatedAt: Date.now(),
    });

    return nextValue;
  },
});

export const getCurrentUser = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      return null;
    }

    return await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
      .unique();
  },
});

export const listAllUsers = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const users = await ctx.db.query("users").collect();
    return users.map((u) => ({
      _id: u._id,
      name: u.name,
      email: u.email,
      role: u.role,
      isTrustedLender: u.isTrustedLender,
    }));
  },
});
