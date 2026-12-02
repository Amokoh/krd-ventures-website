// Applies database migrations (./drizzle/*.sql). Runs automatically before
// `next build` so every Vercel deploy leaves the database schema up to date.
//
// - Does nothing if no database is configured (the public site works without one).
// - Prefers DATABASE_URL_UNPOOLED (Neon's direct connection) because migrations
//   shouldn't go through a connection pooler.
// - Exits non-zero on failure so a broken migration fails the deploy instead
//   of shipping code that doesn't match the database.
import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";

// Local convenience: `npm run db:migrate` run by hand doesn't get Next.js's automatic
// .env.local loading, so read it here (needs Node 20.12+). Real environment
// variables (e.g. on Vercel) always win, and a missing file is fine.
try {
  process.loadEnvFile(".env.local");
} catch {
  // no .env.local — rely on the real environment
}

const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL || process.env.POSTGRES_URL;

if (!url) {
  console.log("[migrate] No DATABASE_URL set — skipping database migrations.");
  process.exit(0);
}

const pool = new Pool({ connectionString: url, max: 1, connectionTimeoutMillis: 15_000 });

try {
  await migrate(drizzle(pool), { migrationsFolder: "./drizzle" });
  console.log("[migrate] Database is up to date.");
} catch (err) {
  console.error("[migrate] Migration failed:", err);
  process.exitCode = 1;
} finally {
  await pool.end();
}
