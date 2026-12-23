import "server-only";
import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { prisma } from "./db";
import { getSetting, setSetting } from "./settings";

/**
 * Admin is reached only through one private login (a username and password the store owner
 * holds), never through a customer account. The username is ADMIN_LOGIN_ID and the password is
 * checked against a bcrypt hash: ADMIN_PASSWORD_HASH on the server, or the hash saved when the
 * owner changes it in Admin → Settings. Neither ever reaches the browser.
 */
const OWNER_EMAIL = "owner@classiccc.invalid"; // internal account behind the admin session; can't receive mail or log in as a customer

export function ownerLoginConfigured() {
  return Boolean(process.env.ADMIN_LOGIN_ID && process.env.ADMIN_PASSWORD_HASH);
}

async function currentHash() {
  return (await getSetting("adminPasswordHash")) || process.env.ADMIN_PASSWORD_HASH || "";
}

const same = (a: string, b: string) => {
  const x = crypto.createHash("sha256").update(a).digest();
  const y = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(x, y);
};

export async function checkOwnerLogin(loginId: string, password: string) {
  if (!ownerLoginConfigured()) return false;
  const idOk = same(loginId.trim().toLowerCase(), process.env.ADMIN_LOGIN_ID!.trim().toLowerCase());
  const pwOk = await bcrypt.compare(password, await currentHash()); // always run, so timing doesn't reveal the username
  return idOk && pwOk;
}

export async function checkOwnerPassword(password: string) {
  return bcrypt.compare(password, await currentHash());
}

export async function setOwnerPassword(password: string) {
  await setSetting("adminPasswordHash", await bcrypt.hash(password, 12));
}

/** The account the admin session belongs to (created on first login). */
export async function ownerAccount() {
  return prisma.user.upsert({
    where: { email: OWNER_EMAIL },
    update: { role: "ADMIN" },
    create: {
      email: OWNER_EMAIL,
      name: "CLASSICCC Owner",
      role: "ADMIN",
      emailVerifiedAt: new Date(),
      // Random, unknown password: this account can't be entered through the customer login.
      passwordHash: await bcrypt.hash(crypto.randomBytes(32).toString("hex"), 12),
    },
  });
}
