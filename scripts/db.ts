// Database access for one-off scripts run with `bun`. Bun loads .env.local over .env,
// so scripts target the dev branch locally unless DATABASE_URL is overridden.
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "../lib/db/schema";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not set.");

export const target = new URL(url).hostname;
export const db = drizzle(neon(url), { schema });

/** Shows which database is about to be written and waits for a yes. */
export function confirmTarget(action: string) {
  console.log(`${action}\nTarget database host: ${target}`);
  if (process.argv.includes("--yes")) return;
  const answer = prompt("Continue? Type yes:");
  if (answer?.trim().toLowerCase() !== "yes") {
    console.log("Cancelled.");
    process.exit(1);
  }
}
