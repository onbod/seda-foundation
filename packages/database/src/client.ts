import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema/index";

export type Database = ReturnType<typeof createDb>;

/**
 * Hosted Postgres (Render external URLs, Neon) rejects non-SSL connections,
 * which surfaces as ECONNRESET. Require SSL for any public hostname unless
 * the URL sets sslmode itself. Local hosts and Render internal hostnames
 * (no dots, e.g. "dpg-xxxx-a") connect without SSL.
 */
function needsSsl(url: string): boolean {
  try {
    const { hostname, searchParams } = new URL(url);
    if (searchParams.has("sslmode")) return false; // postgres.js reads it from the URL
    if (["localhost", "127.0.0.1", "::1"].includes(hostname)) return false;
    return hostname.includes(".");
  } catch {
    return false;
  }
}

export function createDb(databaseUrl?: string) {
  const url = databaseUrl ?? process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is not set");
  }
  const client = postgres(url, {
    max: 10,
    prepare: false,
    // Only add the key when needed: postgres.js treats an explicit
    // `ssl: undefined` as "no SSL", overriding ?sslmode= in the URL.
    ...(needsSsl(url) ? { ssl: "require" as const } : {}),
  });
  return drizzle(client, { schema });
}

export { schema };
