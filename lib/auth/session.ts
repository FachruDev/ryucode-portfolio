import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import { auth } from "./server";

export const getSession = cache(async () => {
  // Session lookups run only for real requests, never inside a prefetch prerender that would
  // abort the database call halfway and log it as a server error.
  await connection();
  return auth.api.getSession({ headers: await headers() });
});

/** Every admin page and server action calls this. The proxy redirect is only a convenience. */
export async function requireAdmin() {
  const session = await getSession();
  if (!session) redirect("/admin/masuk");
  return session;
}
