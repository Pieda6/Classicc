/**
 * Emails that always get admin rights. ADMIN_EMAIL is the first admin created
 * by the seed script; ADMIN_EMAILS is a comma-separated list (e.g. the brand
 * owner's email). Anyone on the list becomes an admin when they sign up or log
 * in — no code change needed, just update the environment variable.
 */
/** The brand owner's account — always an admin. */
const OWNER_EMAILS = ["classicccghost@gmail.com"];

export function adminEmails(): string[] {
  return [...OWNER_EMAILS, process.env.ADMIN_EMAIL ?? "", ...(process.env.ADMIN_EMAILS ?? "").split(",")]
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export function isAdminEmail(email: string) {
  return adminEmails().includes(email.trim().toLowerCase());
}
