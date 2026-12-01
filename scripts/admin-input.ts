// Shared questions for the admin account scripts. Values can come from the environment
// (ADMIN_EMAIL, ADMIN_PASSWORD) for automation; otherwise the script asks in the terminal.

export const MIN_PASSWORD = 12;
export const MAX_PASSWORD = 128;

export function askEmail() {
  const email = (process.env.ADMIN_EMAIL ?? prompt("Admin email:") ?? "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Invalid email.");
  return email;
}

/** Asks twice so a typo cannot lock the owner out. Run it in your own terminal: input is visible. */
export function askNewPassword() {
  const fromEnv = process.env.ADMIN_PASSWORD;
  const password = fromEnv ?? prompt(`New password (min ${MIN_PASSWORD} characters):`) ?? "";
  if (password.length < MIN_PASSWORD) throw new Error(`Password must be at least ${MIN_PASSWORD} characters.`);
  if (password.length > MAX_PASSWORD) throw new Error(`Password must be at most ${MAX_PASSWORD} characters.`);
  if (!fromEnv && prompt("Repeat the password:") !== password) throw new Error("The two passwords do not match.");
  return password;
}
