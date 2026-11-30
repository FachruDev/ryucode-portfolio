import { createAuthClient } from "better-auth/react";

// Same-origin client: requests go to /api/auth, where rate limits and origin checks apply.
export const authClient = createAuthClient();
