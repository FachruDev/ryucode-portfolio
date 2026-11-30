import "server-only";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not set. Add it to .env.local (local) or the Vercel project settings.");

// The Neon HTTP driver queries over fetch(). Without no-store, Next.js keeps those responses in
// its fetch cache (which survives rebuilds and deploys) and serves stale rows that updateTag never
// clears. Caching belongs to the tagged "use cache" functions in lib/journal and lib/site.
export const db = drizzle(neon(url, { fetchOptions: { cache: "no-store" } }), { schema });
