// Sets a new password for the CMS account without the old one, for when it is forgotten.
// Every session of that account is signed out. To change a known password, use the CMS (Akun).
// Usage: bun run admin:password                         (dev database from .env.local)
//        bun --env-file=.env scripts/reset-password.ts  (the database in .env, e.g. production)
import { hashPassword } from "better-auth/crypto";
import { and, eq } from "drizzle-orm";
import { account, session, user } from "../lib/db/schema";
import { askEmail, askNewPassword } from "./admin-input";
import { confirmTarget, db } from "./db";

async function main() {
  confirmTarget("Setting a new CMS password and signing out every session of that account.");

  const email = askEmail();
  const [owner] = await db.select({ id: user.id }).from(user).where(eq(user.email, email)).limit(1);
  if (!owner) throw new Error("No account with this email.");

  const password = askNewPassword();
  const updated = await db
    .update(account)
    .set({ password: await hashPassword(password), updatedAt: new Date() })
    .where(and(eq(account.userId, owner.id), eq(account.providerId, "credential")))
    .returning({ id: account.id });
  if (updated.length === 0) throw new Error("This account has no password login.");

  await db.delete(session).where(eq(session.userId, owner.id));
  console.log(`Password updated for ${email}. All sessions were signed out.`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
