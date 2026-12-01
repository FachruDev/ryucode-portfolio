// Creates the single CMS account. Public sign-up stays disabled.
// Usage: bun run admin:create                       (dev database from .env.local)
//        bun --env-file=.env scripts/create-admin.ts  (the database in .env, e.g. production)
// The script prints the target host and asks for a yes before writing.
import { hashPassword } from "better-auth/crypto";
import { eq } from "drizzle-orm";
import { account, user } from "../lib/db/schema";
import { askEmail, askNewPassword } from "./admin-input";
import { confirmTarget, db } from "./db";

async function main() {
  confirmTarget("Creating the CMS admin account.");

  const email = askEmail();
  const name = (process.env.ADMIN_NAME ?? prompt("Display name:") ?? "Admin").trim() || "Admin";
  const password = askNewPassword();

  const existing = await db.select({ id: user.id }).from(user).where(eq(user.email, email)).limit(1);
  if (existing.length) throw new Error("An account with this email already exists. Use `bun run admin:password` to set a new password.");

  const userId = crypto.randomUUID();
  await db.insert(user).values({ id: userId, name, email, emailVerified: true });
  await db.insert(account).values({
    id: crypto.randomUUID(),
    accountId: userId,
    providerId: "credential",
    userId,
    password: await hashPassword(password),
  });
  console.log(`Admin account created for ${email}. Change the password later in the CMS under Akun.`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
