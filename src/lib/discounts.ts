import "server-only";
import { prisma } from "./db";
import { formatMoney } from "./money";
import { discountAmount } from "./pricing";

export type DiscountCheck =
  | { ok: true; code: string; type: string; value: number; amount: number; label: string }
  | { ok: false; error: string };

/** Validate a code against the current subtotal (minor units). */
export async function checkDiscountCode(raw: string, subtotal: number): Promise<DiscountCheck> {
  const code = raw.trim().toUpperCase();
  if (!code) return { ok: false, error: "Enter a code." };
  const d = await prisma.discountCode.findUnique({ where: { code } });
  const now = new Date();
  if (!d || !d.active) return { ok: false, error: "That code isn't valid." };
  if (d.startsAt && d.startsAt > now) return { ok: false, error: "That code isn't active yet." };
  if (d.endsAt && d.endsAt < now) return { ok: false, error: "That code has expired." };
  if (d.maxUses !== null && d.uses >= d.maxUses) return { ok: false, error: "That code has been fully used." };
  if (subtotal < d.minSubtotal) return { ok: false, error: `Spend ${formatMoney(d.minSubtotal)} or more to use this code.` };
  const amount = discountAmount(subtotal, d);
  return {
    ok: true,
    code: d.code,
    type: d.type,
    value: d.value,
    amount,
    label: d.type === "PERCENT" ? `${d.value}% off` : `${formatMoney(d.value)} off`,
  };
}
