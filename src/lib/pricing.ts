export type PricedLine = { unitPrice: number; quantity: number };

export function subtotalOf(lines: PricedLine[]) {
  return lines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0);
}

/** Delivery fee after applying the free-delivery threshold (0 = disabled). */
export function deliveryFeeFor(subtotal: number, zoneFee: number, freeThreshold: number) {
  if (freeThreshold > 0 && subtotal >= freeThreshold) return 0;
  return zoneFee;
}

/**
 * A delivery option's own free-delivery rule: `freeOver` null uses the
 * store-wide threshold, 0 means always free, any other amount is that state's
 * own threshold.
 */
export type ZoneRule = { fee: number; freeOver: number | null };

export function zoneThreshold(zone: ZoneRule, storeThreshold: number) {
  return zone.freeOver ?? storeThreshold;
}

export function zoneDeliveryFee(amount: number, zone: ZoneRule, storeThreshold: number) {
  if (zone.freeOver === 0 || zone.fee === 0) return 0;
  return deliveryFeeFor(amount, zone.fee, zoneThreshold(zone, storeThreshold));
}

/** How much more the customer must spend for free delivery, or null when it doesn't apply. */
export function amountToFreeDelivery(amount: number, zone: ZoneRule, storeThreshold: number) {
  if (zone.freeOver === 0 || zone.fee === 0) return null;
  const t = zoneThreshold(zone, storeThreshold);
  if (t <= 0) return null;
  return Math.max(0, t - amount);
}

export type DiscountRule = { type: string; value: number };

/** Discount in minor units, never more than the subtotal. */
export function discountAmount(subtotal: number, d: DiscountRule) {
  const raw = d.type === "FIXED" ? d.value : Math.round((subtotal * Math.min(100, Math.max(0, d.value))) / 100);
  return Math.max(0, Math.min(subtotal, raw));
}
