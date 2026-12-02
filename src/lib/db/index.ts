import "server-only";

import { Pool, type PoolClient, type QueryResultRow } from "pg";
import { SCHEMA_SQL } from "./schema.mjs";

/**
 * One shared connection pool per server process. It is kept on globalThis so
 * hot reloads in development don't open a new pool on every edit.
 */
type DbGlobals = { __adazotPool?: Pool; __adazotSchema?: Promise<void> };
const g = globalThis as typeof globalThis & DbGlobals;

function pool(): Pool {
  if (!g.__adazotPool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error("DATABASE_URL is not set. Add your PostgreSQL connection string to .env (see .env.example).");
    }
    g.__adazotPool = new Pool({
      connectionString: strictSslMode(connectionString),
      max: Number(process.env.DATABASE_POOL_MAX) || 10,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 10_000,
    });
    // A dropped idle connection must not crash the server; the pool replaces it.
    g.__adazotPool.on("error", (error) => console.error("[db] idle connection error", error));
  }
  return g.__adazotPool;
}

/**
 * Hosted databases (Neon, Supabase…) hand out URLs with sslmode=require. The
 * driver already treats that as verify-full (certificate and host checked) but
 * logs a warning on every start; naming verify-full keeps the logs clean.
 */
function strictSslMode(url: string): string {
  if (/[?&]uselibpqcompat=true/i.test(url)) return url;
  return url.replace(/([?&]sslmode=)(prefer|require|verify-ca)(?=&|$)/i, "$1verify-full");
}

/**
 * Creates the tables the first time the database is used. The advisory lock
 * stops two server processes from racing on a fresh database.
 */
function ensureSchema(): Promise<void> {
  g.__adazotSchema ??= (async () => {
    const client = await pool().connect();
    try {
      await client.query("BEGIN");
      await client.query("SELECT pg_advisory_xact_lock(72310405)");
      await client.query(SCHEMA_SQL);
      await client.query("COMMIT");
    } catch (error) {
      await client.query("ROLLBACK").catch(() => undefined);
      throw error;
    } finally {
      client.release();
    }
  })().catch((error) => {
    g.__adazotSchema = undefined; // try again on the next request
    throw error;
  });
  return g.__adazotSchema;
}

export async function query<R extends QueryResultRow = QueryResultRow>(text: string, params?: unknown[]) {
  await ensureSchema();
  return pool().query<R>(text, params);
}

/** Runs `work` in a transaction: everything is saved, or nothing is. */
export async function transaction<T>(work: (client: PoolClient) => Promise<T>): Promise<T> {
  await ensureSchema();
  const client = await pool().connect();
  try {
    await client.query("BEGIN");
    const result = await work(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }
}

export const toIso = (value: Date | string | null | undefined): string => (value ? new Date(value).toISOString() : "");
