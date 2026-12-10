import { httpRouter } from "convex/server";
import { internal } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import { httpAction } from "./_generated/server";
import { getConvexHttpApiKey } from "./lib/env";
import { constantTimeEqual } from "./lib/hmac";

const http = httpRouter();

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function authorizeBearerRequest(request: Request): Response | null {
  let expectedKey: string;
  try {
    expectedKey = getConvexHttpApiKey();
  } catch {
    return jsonResponse(
      { error: "Server misconfiguration: missing CONVEX_HTTP_API_KEY." },
      500,
    );
  }

  const authHeader = request.headers.get("Authorization") ?? "";
  if (!authHeader.startsWith("Bearer ")) {
    return jsonResponse({ error: "Unauthorized" }, 401);
  }

  const providedKey = authHeader.slice("Bearer ".length).trim();
  if (!providedKey || !constantTimeEqual(providedKey, expectedKey)) {
    return jsonResponse({ error: "Unauthorized" }, 401);
  }

  return null;
}

http.route({
  path: "/api/overdue-loans",
  method: "GET",
  handler: httpAction(async (ctx, request) => {
    const authError = authorizeBearerRequest(request);
    if (authError) return authError;

    const loans = await ctx.runQuery(internal.requests.listOverdueLoans, {
      now: Date.now(),
    });

    return jsonResponse({ loans });
  }),
});

http.route({
  path: "/api/loans/reminder-ack",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    const authError = authorizeBearerRequest(request);
    if (authError) return authError;

    let body: {
      idempotencyKey?: unknown;
      requestId?: unknown;
      eventType?: unknown;
    };
    try {
      body = (await request.json()) as typeof body;
    } catch {
      return jsonResponse({ error: "Invalid JSON body." }, 400);
    }

    if (
      typeof body.idempotencyKey !== "string" ||
      !body.idempotencyKey.trim()
    ) {
      return jsonResponse(
        { error: "idempotencyKey must be a non-empty string." },
        400,
      );
    }

    const result = await ctx.runMutation(internal.requests.acknowledgeReminder, {
      idempotencyKey: body.idempotencyKey.trim(),
      requestId:
        typeof body.requestId === "string" && body.requestId.trim()
          ? (body.requestId.trim() as Id<"borrowRequests">)
          : undefined,
      eventType:
        typeof body.eventType === "string" && body.eventType.trim()
          ? body.eventType.trim()
          : undefined,
      payload: JSON.stringify(body),
    });

    return jsonResponse({ ok: true, ...result });
  }),
});

http.route({
  path: "/api/test/e2e-loan",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    const authError = authorizeBearerRequest(request);
    if (authError) return authError;

    let body: {
      action?: string;
      requestId?: string;
      toolId?: string;
      createdTestTool?: boolean;
    };
    try {
      body = (await request.json()) as typeof body;
    } catch {
      return jsonResponse({ error: "Invalid JSON body." }, 400);
    }

    if (body.action === "start") {
      const result = await ctx.runMutation(internal.requests.runE2eTestStart, {});
      return jsonResponse({ ok: true, ...result });
    }

    if (body.action === "cleanup" && typeof body.requestId === "string") {
      const result = await ctx.runMutation(
        internal.requests.runE2eTestCleanup,
        {
          requestId: body.requestId as Id<"borrowRequests">,
          toolId: body.toolId ? (body.toolId as Id<"tools">) : undefined,
          createdTestTool: Boolean(body.createdTestTool),
        },
      );
      return jsonResponse({ ok: true, ...result });
    }

    return jsonResponse(
      { error: "Invalid action. Use 'start' or 'cleanup'." },
      400,
    );
  }),
});

export default http;
