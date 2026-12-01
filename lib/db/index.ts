import "server-only";
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

/**
 * Vercel's Neon integration provides DATABASE_URL (pooled). POSTGRES_URL is
 * accepted as a fallback for other Vercel Postgres-style setups.
 */
export function databaseUrl(): string | undefined {
  return process.env.DATABASE_URL || process.env.POSTGRES_URL || undefined;
}

export function isDatabaseConfigured(): boolean {
  return Boolean(databaseUrl());
}

export class DatabaseNotConfiguredError extends Error {
  constructor() {
    super("DATABASE_URL is not set.");
    this.name = "DatabaseNotConfiguredError";
  }
}

type Db = NodePgDatabase<typeof schema>;
const globalForDb = globalThis as unknown as { __krdDb?: Db };

/** Lazily creates one pooled connection per server instance (reused across hot reloads in dev). */
export function getDb(): Db {
  if (globalForDb.__krdDb) return globalForDb.__krdDb;

  const url = databaseUrl();
  if (!url) throw new DatabaseNotConfiguredError();

  const pool = new Pool({
    connectionString: url,
    max: Number(process.env.DB_POOL_MAX ?? 5),
    idleTimeoutMillis: 10_000,
    connectionTimeoutMillis: 10_000,
  });
  // Without a handler, an idle-client error would crash the process.
  pool.on("error", (err) => console.error("Postgres pool error:", err.message));

  globalForDb.__krdDb = drizzle(pool, { schema });
  return globalForDb.__krdDb;
}
