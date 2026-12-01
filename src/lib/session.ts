import { SignJWT, jwtVerify } from "jose";

// Edge-safe session helpers (used by middleware and server code).
export const SESSION_COOKIE = "classicc_session";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 30; // 30 days

export type SessionPayload = { sub: string; role: string };

let derived: Promise<Uint8Array> | null = null;

/**
 * The signing key. AUTH_SECRET is preferred. If it hasn't been set, the key is
 * derived from the (private) database connection string so a deployment
 * without AUTH_SECRET still works securely instead of crashing.
 */
async function key(): Promise<Uint8Array> {
  const secret = process.env.AUTH_SECRET;
  if (secret && secret.length >= 16) return new TextEncoder().encode(secret);
  const db = process.env.DATABASE_URL || process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_POSTGRES_URL;
  if (db) {
    derived ??= crypto.subtle
      .digest("SHA-256", new TextEncoder().encode(`classiccc-session-v1:${db}`))
      .then((buf) => new Uint8Array(buf));
    return derived;
  }
  if (process.env.NODE_ENV === "production") throw new Error("AUTH_SECRET is not set");
  return new TextEncoder().encode("dev-only-insecure-secret-change-me");
}

export async function signSession(payload: SessionPayload) {
  return new SignJWT({ role: payload.role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE}s`)
    .sign(await key());
}

export async function verifySession(token: string | undefined): Promise<SessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, await key(), { algorithms: ["HS256"] });
    if (!payload.sub) return null;
    return { sub: payload.sub, role: String(payload.role ?? "CUSTOMER") };
  } catch {
    return null;
  }
}
