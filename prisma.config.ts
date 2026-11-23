import { existsSync } from "node:fs";
import { defineConfig } from "prisma/config";

// Prisma 7 no longer loads env files itself. Locally, pick up the file that
// `vercel env pull` writes; on Vercel the variables are already set.
if (existsSync(".env.local")) {
  process.loadEnvFile(".env.local");
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  datasource: {
    // CLI commands (db pull, migrate) need the direct, non-pooled connection.
    // `prisma generate` does not connect, so an empty value is fine there.
    url: process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL ?? "",
  },
});
