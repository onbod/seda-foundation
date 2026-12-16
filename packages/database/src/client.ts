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
    // Close idle connections before a pooler (e.g. Supabase) drops them silently;
    // otherwise the next query waits on a dead socket and the request hangs.
    idle_timeout: 20,
    // Fail fast instead of hanging when the database can't be reached.
    connect_timeout: 10,
    // One query at a time per connection. postgres.js otherwise pipelines extra
    // queries down a busy connection, which a transaction-mode pooler (Supabase
    // port 6543) doesn't handle: the queries sit in ClientRead and never finish.
    // (Option not in postgres.js's types; 0 disables pipelining.)
    ...({ max_pipeline: 0 } as Record<string, number>),
    // Only add the key when needed: postgres.js treats an explicit
    // `ssl: undefined` as "no SSL", overriding ?sslmode= in the URL.
    ...(needsSsl(url) ? { ssl: "require" as const } : {}),
  });
  return drizzle(client, { schema });
}

export { schema };
