// Checks the DATABASE_URL connection and creates the tables if they don't exist.
// Usage: npm run db:setup
import pg from "pg";
import { SCHEMA_SQL } from "../src/lib/db/schema.mjs";

try {
  process.loadEnvFile(".env");
} catch {
  /* no .env file: use the environment as is */
}

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is not set. Add it to .env (see .env.example).");
  process.exit(1);
}

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
try {
  await client.connect();
  await client.query("BEGIN");
  await client.query("SELECT pg_advisory_xact_lock(72310405)");
  await client.query(SCHEMA_SQL);
  await client.query("COMMIT");
  const { rows } = await client.query(
    `SELECT c.relname AS table, c.reltuples::bigint AS approx_rows
     FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
     WHERE n.nspname = current_schema() AND c.relkind = 'r' ORDER BY c.relname`,
  );
  const { rows: info } = await client.query("SELECT current_database() AS db, current_user AS usr, version() AS v");
  console.log(`Connected to "${info[0].db}" as ${info[0].usr} (${info[0].v.split(",")[0]}).`);
  console.log(`Tables ready: ${rows.map((r) => r.table).join(", ")}`);
} catch (error) {
  await client.query("ROLLBACK").catch(() => undefined);
  console.error("Database setup failed:", error.message);
  process.exitCode = 1;
} finally {
  await client.end().catch(() => undefined);
}
