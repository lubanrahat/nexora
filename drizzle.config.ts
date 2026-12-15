import { config } from "dotenv"
import { defineConfig } from "drizzle-kit"

// Drizzle Kit loads .env on its own but not .env.local, which is where
// `neon link` writes the connection strings.
config({ path: [".env.local", ".env"], quiet: true })

export default defineConfig({
  schema: "./lib/db/schema.ts",
  dialect: "postgresql",
  dbCredentials: {
    // Schema pushes must use the direct (non-pooled) connection.
    url: process.env.DATABASE_URL_UNPOOLED!,
  },
})
