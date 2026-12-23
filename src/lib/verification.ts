import "server-only";
import crypto from "node:crypto";
import { prisma } from "./db";
import { emailConfigured, sendVerificationCode } from "./email";

const CODE_TTL_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 5;
const RESEND_AFTER_MS = 45 * 1000;

/**
 * New accounts must confirm their email with a code once the store can send email. Locally
 * (no email set up) the code is printed in the server console, so the flow can still be tried.
 */
export function verificationEnabled() {
  return emailConfigured() || process.env.NODE_ENV !== "production";
}

const hash = (userId: string, code: string) => crypto.createHash("sha256").update(`${userId}:${code}`).digest("hex");

/** Emails a fresh 6-digit code (older codes stop working). Returns false if asked again too soon. */
export async function issueEmailCode(user: { id: string; email: string; name: string }, { force = false } = {}) {
  const latest = await prisma.emailCode.findFirst({ where: { userId: user.id }, orderBy: { createdAt: "desc" } });
  if (!force && latest && Date.now() - latest.createdAt.getTime() < RESEND_AFTER_MS) return false;
  const code = String(crypto.randomInt(0, 1_000_000)).padStart(6, "0");
  await prisma.$transaction([
    prisma.emailCode.deleteMany({ where: { userId: user.id } }),
    prisma.emailCode.create({ data: { userId: user.id, codeHash: hash(user.id, code), expiresAt: new Date(Date.now() + CODE_TTL_MS) } }),
  ]);
  await sendVerificationCode(user.email, user.name, code);
  return true;
}

/** Has the person got a code that still works? Used to avoid sending a second one on log-in. */
export async function hasLiveCode(userId: string) {
  return (await prisma.emailCode.count({ where: { userId, expiresAt: { gt: new Date() }, attempts: { lt: MAX_ATTEMPTS } } })) > 0;
}

export type CodeCheck = "ok" | "wrong" | "expired";

export async function checkEmailCode(userId: string, input: string): Promise<CodeCheck> {
  const code = input.replace(/\D/g, "");
  const row = await prisma.emailCode.findFirst({ where: { userId }, orderBy: { createdAt: "desc" } });
  if (!row || row.expiresAt < new Date() || row.attempts >= MAX_ATTEMPTS) return "expired";
  const a = Buffer.from(hash(userId, code));
  const b = Buffer.from(row.codeHash);
  if (code.length !== 6 || !crypto.timingSafeEqual(a, b)) {
    await prisma.emailCode.update({ where: { id: row.id }, data: { attempts: { increment: 1 } } });
    return row.attempts + 1 >= MAX_ATTEMPTS ? "expired" : "wrong";
  }
  await prisma.$transaction([
    prisma.user.update({ where: { id: userId }, data: { emailVerifiedAt: new Date() } }),
    prisma.emailCode.deleteMany({ where: { userId } }),
  ]);
  return "ok";
}

/** Throwaway inbox services people use to sign up without a real email. */
const DISPOSABLE = new Set([
  "mailinator.com", "yopmail.com", "guerrillamail.com", "guerrillamail.net", "sharklasers.com", "10minutemail.com",
  "10minutemail.net", "tempmail.com", "temp-mail.org", "temp-mail.io", "tempmail.net", "tempmailo.com", "tempr.email",
  "throwawaymail.com", "trashmail.com", "getnada.com", "nada.email", "dispostable.com", "maildrop.cc", "mintemail.com",
  "mohmal.com", "emailondeck.com", "fakeinbox.com", "fakemail.net", "spamgourmet.com", "mailnesia.com", "mailcatch.com",
  "moakt.com", "burnermail.io", "inboxkitten.com", "tmail.ws", "tmpmail.org", "tmpmail.net", "1secmail.com",
  "1secmail.net", "1secmail.org", "emailfake.com", "crazymailing.com", "mail.tm", "mail.gw", "dropmail.me",
  "minuteinbox.com", "discard.email", "spambox.us", "trbvm.com", "byom.de", "mytemp.email", "luxusmail.org",
]);

export function isDisposableEmail(email: string) {
  const domain = email.split("@")[1]?.toLowerCase() ?? "";
  return DISPOSABLE.has(domain) || [...DISPOSABLE].some((d) => domain.endsWith(`.${d}`));
}
