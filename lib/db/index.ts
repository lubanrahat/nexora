import { drizzle } from "drizzle-orm/node-postgres"
import { Pool } from "pg"

import * as schema from "./schema"

// Reuse the pool across dev hot reloads so connections are not leaked.
const globalForDb = globalThis as unknown as { pool: Pool | undefined }

export const pool =
  globalForDb.pool ??
  new Pool({
    // Pooled connection (hostname contains `-pooler`).
    connectionString: process.env.DATABASE_URL,
  })

pool.on("error", (error) => {
  console.error("Postgres pool error:", error.message)
})

if (process.env.NODE_ENV !== "production") {
  globalForDb.pool = pool
}

export const db = drizzle(pool, { schema })
