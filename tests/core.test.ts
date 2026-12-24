import { test } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import { deliveryFeeFor, subtotalOf } from "../src/lib/pricing";
import { toMinor, toMajor } from "../src/lib/money";
import { isValidSigningSecretSignature, isValidWebhookSignature } from "../src/lib/paystack-signature";
import { sortSizes } from "../src/lib/constants";
import { slugify } from "../src/lib/utils";

test("subtotal sums unit price × quantity", () => {
  assert.equal(subtotalOf([{ unitPrice: 4850000, quantity: 2 }, { unitPrice: 6800000, quantity: 1 }]), 16500000);
  assert.equal(subtotalOf([]), 0);
});

test("delivery is free at or above the threshold, and threshold 0 disables it", () => {
  assert.equal(deliveryFeeFor(15000000, 350000, 15000000), 0);
  assert.equal(deliveryFeeFor(14999999, 350000, 15000000), 350000);
  assert.equal(deliveryFeeFor(99999999, 350000, 0), 350000);
});

test("admin price input converts to minor units", () => {
  assert.equal(toMinor("48,500"), 4850000);
  assert.equal(toMinor("12.5"), 1250);
  assert.ok(Number.isNaN(toMinor("abc")));
  assert.equal(toMajor(4850000), "48500");
  assert.equal(toMajor(1250), "12.50");
});

test("webhook signature: accepts valid HMAC-SHA512, rejects tampering", () => {
  const secret = "sk_test_123";
  const body = JSON.stringify({ event: "charge.success", data: { reference: "CLS_x", amount: 1000 } });
  const sig = crypto.createHmac("sha512", secret).update(body).digest("hex");
  assert.equal(isValidWebhookSignature(body, sig, secret), true);
  assert.equal(isValidWebhookSignature(body.replace("1000", "1"), sig, secret), false);
  assert.equal(isValidWebhookSignature(body, sig, "sk_test_other"), false);
  assert.equal(isValidWebhookSignature(body, null, secret), false);
  assert.equal(isValidWebhookSignature(body, "nothex", secret), false);
});

test("Paystack-Signature (signing secret) is checked with its timestamp", () => {
  const secret = "whsec_test_abc";
  const body = Buffer.from(JSON.stringify({ event: "charge.success", data: { reference: "CLS_y", amount: 2500 } }));
  const t = 1798000000;
  const sign = (k: string, ts = t) => crypto.createHmac("sha512", k).update(`${ts}.`).update(body).digest("hex");
  const header = `t=${t},v1=whk_1:${sign(secret)}`;
  assert.equal(isValidSigningSecretSignature(body, header, [secret], t + 10), true);
  // rotation: either of two signatures may match, and unknown fields are ignored
  assert.equal(isValidSigningSecretSignature(body, `t=${t},v1=whk_0:${sign("whsec_old")},v1=whk_1:${sign(secret)},v2=x`, [secret], t), true);
  assert.equal(isValidSigningSecretSignature(Buffer.from(body.toString().replace("2500", "1")), header, [secret], t), false);
  assert.equal(isValidSigningSecretSignature(body, header, ["whsec_other"], t), false);
  assert.equal(isValidSigningSecretSignature(body, header, [secret], t + 301), false); // too old
  assert.equal(isValidSigningSecretSignature(body, `t=${t + 5},v1=whk_1:${sign(secret)}`, [secret], t), false); // t changed
  assert.equal(isValidSigningSecretSignature(body, null, [secret], t), false);
  assert.equal(isValidSigningSecretSignature(body, header, [], t), false);
});

test("sizes sort in garment order, unknown sizes numerically after", () => {
  assert.deepEqual(sortSizes(["XL", "S", "M", "XS"]), ["XS", "S", "M", "XL"]);
  assert.deepEqual(sortSizes(["42", "40", "41"]), ["40", "41", "42"]);
});

test("slugify", () => {
  assert.equal(slugify("Men’s Knit Cardigan — Écru!"), "men-s-knit-cardigan-ecru");
});

test("price parsing rejects malformed input instead of treating it as zero", () => {
  assert.ok(Number.isNaN(toMinor("")));
  assert.ok(Number.isNaN(toMinor("1.2.3")));
  assert.ok(Number.isNaN(toMinor("-500")));
  assert.equal(toMinor("₦ 3,000"), 300000);
  assert.equal(toMinor("0"), 0);
});

import { amountToFreeDelivery, discountAmount, zoneDeliveryFee } from "../src/lib/pricing";

test("per-state delivery: own threshold, always-free, or store-wide fallback", () => {
  const edo = { fee: 600000, freeOver: 25000000 };
  assert.equal(zoneDeliveryFee(24999999, edo, 15000000), 600000);
  assert.equal(zoneDeliveryFee(25000000, edo, 15000000), 0);
  assert.equal(zoneDeliveryFee(100, { fee: 300000, freeOver: 0 }, 15000000), 0);
  assert.equal(zoneDeliveryFee(15000000, { fee: 300000, freeOver: null }, 15000000), 0);
  assert.equal(amountToFreeDelivery(19100000, edo, 15000000), 5900000);
  assert.equal(amountToFreeDelivery(100, { fee: 300000, freeOver: null }, 0), null);
});

test("discounts: percent rounds, fixed is capped at the subtotal", () => {
  assert.equal(discountAmount(1000000, { type: "PERCENT", value: 10 }), 100000);
  assert.equal(discountAmount(500000, { type: "FIXED", value: 900000 }), 500000);
  assert.equal(discountAmount(500000, { type: "PERCENT", value: 150 }), 500000);
});

test("orderTotals: PAY_TOTAL codes cover delivery and never raise the price", async () => {
  const { orderTotals } = await import("../src/lib/pricing.ts");
  const zone = { fee: 600000, freeOver: null };
  // ₦24,000 item + ₦6,000 delivery, code says pay ₦100 in total
  assert.deepEqual(orderTotals(2400000, zone, 0, { type: "PAY_TOTAL", value: 10000 }), { discount: 2990000, deliveryFee: 600000, total: 10000 });
  // order already cheaper than the code's amount: customer pays the normal price
  assert.deepEqual(orderTotals(5000, { fee: 0, freeOver: null }, 0, { type: "PAY_TOTAL", value: 10000 }), { discount: 0, deliveryFee: 0, total: 5000 });
  // normal codes still come off the items only
  assert.deepEqual(orderTotals(2400000, zone, 0, { type: "FIXED", value: 400000 }), { discount: 400000, deliveryFee: 600000, total: 2600000 });
  assert.deepEqual(orderTotals(2400000, zone, 0, null), { discount: 0, deliveryFee: 600000, total: 3000000 });
});
