function requireConvexEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing required Convex environment variable: ${name}`);
  }
  return value;
}

export function getAdminEmails(): string[] {
  const raw = requireConvexEnv("ADMIN_EMAILS");
  return raw
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}

export function getN8nWebhookSecret(): string {
  return requireConvexEnv("N8N_WEBHOOK_SECRET");
}

export function getConvexHttpApiKey(): string {
  return requireConvexEnv("CONVEX_HTTP_API_KEY");
}

export function getN8nWebhookUrl(): string {
  return requireConvexEnv("N8N_WEBHOOK_URL");
}
