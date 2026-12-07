import type { db as localDatabase } from "@app/database";
import type { createDatabase } from "@app/database/cloudflare";
import * as schema from "@app/database/schema";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";

export function createAuth(
  db: typeof localDatabase | ReturnType<typeof createDatabase>,
  secret: string,
  baseURL: string,
  trustedOrigins: string[],
) {
  return betterAuth({
    secret,
    baseURL,
    trustedOrigins,
    database: drizzleAdapter(db, { provider: "sqlite", schema, usePlural: true }),
    // The schema creates each id, so rows from Better Auth and from the API share one format.
    advanced: { database: { generateId: false } },
    emailAndPassword: { enabled: true },
  });
}

export function parseTrustedOrigins(value: string | undefined) {
  return (value ?? "")
    .split(",")
    .map((origin) => origin.trim())
    .filter((origin) => origin.length > 0);
}

export type Auth = ReturnType<typeof createAuth>;
