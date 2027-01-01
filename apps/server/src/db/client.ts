import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { env } from "../config/env.js";
import { schema } from "./schema.js";

export const pool = env.DATABASE_URL
  ? new Pool({ connectionString: env.DATABASE_URL })
  : null;

export const database = pool ? drizzle(pool, { schema }) : null;

export type DatabaseHealth =
  | "connected"
  | "not_configured"
  | "unavailable";

export async function checkDatabase(): Promise<DatabaseHealth> {
  if (!pool) return "not_configured";

  try {
    await pool.query("SELECT 1");
    return "connected";
  } catch {
    return "unavailable";
  }
}

export async function closeDatabase(): Promise<void> {
  if (pool) await pool.end();
}
