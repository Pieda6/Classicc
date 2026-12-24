import "server-only";
import { prisma } from "./db";
import { formatMoney } from "./money";
import { discountAmount } from "./pricing";

export type DiscountCheck =
  | { ok: true; code: string; type: string; value: number; amount: number; label: string }
  | { ok: false; error: string };

/** Validate a code against the current subtotal (minor units). */
export async function checkDiscountCode(raw: string, subtotal: number, state?: string | null): Promise<DiscountCheck> {
  const code = raw.trim().toUpperCase();
  if (!code) return { ok: false, error: "Enter a code." };
  const d = await prisma.discountCode.findUnique({ where: { code } });
  const now = new Date();
  if (!d || !d.active) return { ok: false, error: "That code isn't valid." };
  if (d.startsAt && d.startsAt > now) return { ok: false, error: "That code isn't active yet." };
  if (d.endsAt && d.endsAt < now) return { ok: false, error: "That code has expired." };
  if (d.maxUses !== null && d.uses >= d.maxUses) return { ok: false, error: "That code has been fully used." };
  if (subtotal < d.minSubtotal) return { ok: false, error: `Spend ${formatMoney(d.minSubtotal)} or more to use this code.` };
  if (d.onlyState) {
    const s = (state ?? "").trim().toLowerCase();
    if (!s) return { ok: false, error: `Choose ${d.onlyState} as your delivery state first, then apply this code.` };
    if (s !== d.onlyState.trim().toLowerCase()) return { ok: false, error: `This code only works for delivery to ${d.onlyState}.` };
  }
  const amount = discountAmount(subtotal, d);
  return {
    ok: true,
    code: d.code,
    type: d.type,
    value: d.value,
    amount,
    label: d.type === "PERCENT" ? `${d.value}% off` : d.type === "PAY_TOTAL" ? `pay only ${formatMoney(d.value)} in total` : `${formatMoney(d.value)} off`,
  };
}
