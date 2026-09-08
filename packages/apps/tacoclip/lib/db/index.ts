import { drizzle } from "drizzle-orm/node-postgres"
import { Pool } from "pg"
import * as schema from "./schema"

/** Pool enxuto para Vercel serverless — evita esgotar conexões Neon. */
export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: Number(process.env.PG_POOL_MAX || "4"),
  idleTimeoutMillis: 10_000,
  connectionTimeoutMillis: 8_000,
  ssl:
    process.env.DATABASE_URL?.includes("sslmode=require") ||
    process.env.NODE_ENV === "production"
      ? { rejectUnauthorized: false }
      : undefined,
})
export const db = drizzle(pool, { schema })
