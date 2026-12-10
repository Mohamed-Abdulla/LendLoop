import { v } from "convex/values";
import { mutation } from "./_generated/server";

const DEMO_TOOLS = [
  {
    name: "DeWalt 20V Cordless Hammer Drill",
    description:
      "Brushless 1/2-inch hammer drill with two 5.0Ah batteries, charger, and masonry bit set.",
    category: "Power Tools",
    condition: "good" as const,
    isAvailable: true,
    imageUrl:
      "https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=800&q=80",
  },
  {
    name: "Werner 24ft Fiberglass Extension Ladder",
    description:
      "Type IA 300-lb duty rating extension ladder, great for gutter cleaning and exterior painting.",
    category: "Ladders & Scaffolding",
    condition: "good" as const,
    isAvailable: true,
    imageUrl:
      "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80",
  },
  {
    name: "Sun Joe 2030 PSI Electric Pressure Washer",
    description:
      "Includes 15°, 25°, and turbo nozzles plus a 35ft power cord and 20ft high-pressure hose.",
    category: "Outdoor & Garden",
    condition: "new" as const,
    isAvailable: true,
    imageUrl:
      "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=800&q=80",
  },
  {
    name: "Bosch 10-Inch Dual-Bevel Miter Saw",
    description:
      "Sliding compound miter saw with laser guide and 60-tooth finish blade for trim and framing.",
    category: "Power Tools",
    condition: "good" as const,
    isAvailable: true,
    imageUrl:
      "https://images.unsplash.com/photo-1572981779307-38b8cabb2407?auto=format&fit=crop&w=800&q=80",
  },
  {
    name: "Fiskars 14ft Telescoping Tree Pruner",
    description:
      "Lightweight extendable pole saw and bypass pruner for high branches up to 1.25 inches thick.",
    category: "Outdoor & Garden",
    condition: "fair" as const,
    isAvailable: true,
    imageUrl:
      "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=800&q=80",
  },
  {
    name: "Fluke 117 Digital Multimeter",
    description:
      "True-RMS multimeter with non-contact voltage detection for household electrical troubleshooting.",
    category: "Electrical & Testing",
    condition: "new" as const,
    isAvailable: true,
    imageUrl:
      "https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&w=800&q=80",
  },
  {
    name: "Gorilla Carts 600-lb Steel Utility Wagon",
    description:
      "Convertible dump cart with pneumatic tires for hauling mulch, soil, or firewood.",
    category: "Outdoor & Garden",
    condition: "good" as const,
    isAvailable: true,
    imageUrl:
      "https://images.unsplash.com/photo-1591857177580-dc82b9ac4e1e?auto=format&fit=crop&w=800&q=80",
  },
  {
    name: "Kreg Pocket-Hole Jig 720PRO",
    description:
      "Self-adjusting pocket-hole jig with clamping station and starter screw kit for woodworking.",
    category: "Hand Tools",
    condition: "new" as const,
    isAvailable: true,
    imageUrl:
      "https://images.unsplash.com/photo-1530124566582-a618bc2615dc?auto=format&fit=crop&w=800&q=80",
  },
];

/**
 * Idempotent mutation that seeds 8 realistic neighborhood tools under the
 * specified user's account (looked up by email) if `tools` is currently empty.
 */
export const seedDemoData = mutation({
  args: { ownerEmail: v.string() },
  handler: async (ctx, args) => {
    const owner = await ctx.db
      .query("users")
      .filter((q) => q.eq(q.field("email"), args.ownerEmail))
      .first();

    if (!owner) {
      throw new Error(
        `User with email "${args.ownerEmail}" not found in users table.`,
      );
    }

    const now = Date.now();
    const existingTools = await ctx.db
      .query("tools")
      .withIndex("by_ownerId", (q) => q.eq("ownerId", owner._id))
      .collect();

    if (existingTools.length > 0) {
      const imageByName = new Map(
        DEMO_TOOLS.map((t) => [t.name, t.imageUrl] as const),
      );
      let patched = 0;
      await Promise.all(
        existingTools.map(async (tool) => {
          const matchingUrl = imageByName.get(tool.name);
          if (!tool.imageUrl && matchingUrl) {
            await ctx.db.patch(tool._id, {
              imageUrl: matchingUrl,
              updatedAt: now,
            });
            patched += 1;
          }
        }),
      );
      return {
        seeded: false,
        patched,
        reason:
          patched > 0
            ? `Patched ${patched} existing tools with imageUrl.`
            : "Tools table already has data.",
        count: 0,
      };
    }

    await Promise.all(
      DEMO_TOOLS.map((tool) =>
        ctx.db.insert("tools", {
          ownerId: owner._id,
          name: tool.name,
          description: tool.description,
          category: tool.category,
          condition: tool.condition,
          isAvailable: tool.isAvailable,
          imageUrl: tool.imageUrl,
          createdAt: now,
          updatedAt: now,
        }),
      ),
    );

    return { seeded: true, count: DEMO_TOOLS.length };
  },
});
