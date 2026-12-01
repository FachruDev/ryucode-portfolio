import "server-only";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { db } from "@/lib/db/client";
import * as schema from "@/lib/db/schema";

// One owner, no public sign-up. The admin account is created with `bun run admin:create`.
export const auth = betterAuth({
  appName: "ryucode",
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: { user: schema.user, session: schema.session, account: schema.account, verification: schema.verification, rateLimit: schema.rateLimit },
  }),
  emailAndPassword: {
    enabled: true,
    disableSignUp: true,
    minPasswordLength: 12,
    maxPasswordLength: 128,
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
  },
  rateLimit: {
    enabled: true,
    storage: "database",
    window: 60,
    max: 60,
    customRules: {
      "/sign-in/email": { window: 300, max: 5 },
      // Needs a session, but a stolen cookie must not be able to guess the current password.
      "/change-password": { window: 300, max: 5 },
    },
  },
  advanced: {
    cookiePrefix: "ryucode",
  },
  // Must stay last: lets server actions set the session cookie.
  plugins: [nextCookies()],
});
