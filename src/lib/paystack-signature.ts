import crypto from "node:crypto";

type Body = string | Buffer;

/**
 * Old scheme (X-Paystack-Signature, deprecated by Paystack): hex HMAC-SHA512 of the raw body,
 * keyed with the secret key.
 */
export function isValidWebhookSignature(rawBody: Body, signature: string | null, secret: string) {
  if (!signature || !/^[0-9a-f]{128}$/.test(signature)) return false;
  const expected = crypto.createHmac("sha512", secret).update(rawBody).digest();
  return crypto.timingSafeEqual(expected, Buffer.from(signature, "hex"));
}

/** Paystack-Signature may be at most this far from our clock, so old webhooks can't be replayed. */
export const SIGNATURE_TOLERANCE_SECONDS = 300;

/**
 * New scheme (Paystack-Signature: t=<unix>,v1=<key id>:<hex>[,v1=...]): HMAC-SHA512 of "t." + raw
 * body, keyed with the whole webhook signing secret (whsec_...). Any v1 may match: there are two
 * while a secret is being rotated.
 */
export function isValidSigningSecretSignature(
  rawBody: Body,
  header: string | null,
  secrets: string[],
  now = Math.floor(Date.now() / 1000),
) {
  if (!header || secrets.length === 0) return false;
  let t: number | null = null;
  const sigs: string[] = [];
  for (const part of header.split(",")) {
    const i = part.indexOf("=");
    if (i === -1) continue;
    const key = part.slice(0, i).trim();
    const value = part.slice(i + 1).trim();
    if (key === "t") {
      if (t !== null || !/^[0-9]+$/.test(value)) return false;
      t = Number(value);
    } else if (key === "v1") {
      const j = value.indexOf(":");
      if (j !== -1) sigs.push(value.slice(j + 1));
    }
  }
  if (t === null || sigs.length === 0 || Math.abs(now - t) > SIGNATURE_TOLERANCE_SECONDS) return false;
  for (const secret of secrets) {
    const expected = crypto.createHmac("sha512", secret).update(`${t}.`).update(rawBody).digest();
    for (const hex of sigs) {
      if (/^[0-9a-f]{128}$/.test(hex) && crypto.timingSafeEqual(expected, Buffer.from(hex, "hex"))) return true;
    }
  }
  return false;
}
