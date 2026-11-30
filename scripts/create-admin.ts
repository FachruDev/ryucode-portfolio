// Creates the single CMS account. Public sign-up stays disabled.
// Usage: bun scripts/create-admin.ts            (asks for email, name and password)
//        ADMIN_EMAIL=.. ADMIN_PASSWORD=.. bun scripts/create-admin.ts --yes
import { hashPassword } from "better-auth/crypto";
import { eq } from "drizzle-orm";
import { account, user } from "../lib/db/schema";
import { confirmTarget, db } from "./db";

async function main() {
  confirmTarget("Creating the CMS admin account.");

  const email = (process.env.ADMIN_EMAIL ?? prompt("Admin email:") ?? "").trim().toLowerCase();
  const name = (process.env.ADMIN_NAME ?? prompt("Display name:") ?? "Admin").trim() || "Admin";
  const password = process.env.ADMIN_PASSWORD ?? prompt("Password (min 12 characters):") ?? "";

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Invalid email.");
  if (password.length < 12) throw new Error("Password must be at least 12 characters.");

  const existing = await db.select({ id: user.id }).from(user).where(eq(user.email, email)).limit(1);
  if (existing.length) throw new Error("An account with this email already exists.");

  const userId = crypto.randomUUID();
  await db.insert(user).values({ id: userId, name, email, emailVerified: true });
  await db.insert(account).values({
    id: crypto.randomUUID(),
    accountId: userId,
    providerId: "credential",
    userId,
    password: await hashPassword(password),
  });
  console.log(`Admin account created for ${email}.`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
