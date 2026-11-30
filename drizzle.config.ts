import { defineConfig } from "drizzle-kit";

// Migrations never fall back to DATABASE_URL: drizzle-kit also reads .env, which points at
// production. Name the target explicitly every time:
//   MIGRATION_DATABASE_URL="postgresql://..." bun run db:migrate
const url = process.env.MIGRATION_DATABASE_URL;
const generating = process.argv.includes("generate");
if (!url && !generating) throw new Error("Set MIGRATION_DATABASE_URL to the database you mean to migrate.");

export default defineConfig({
  schema: "./lib/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: { url: url ?? "" },
});
