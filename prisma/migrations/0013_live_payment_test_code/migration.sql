-- One-time code for the owner's first real Paystack payment: takes ₦23,900 off a ₦24,000+
-- order, so the test costs ₦100 plus delivery. Usable once, and only until 31 December 2026.
-- Admin → Discounts shows it and can switch it off or delete it.
INSERT INTO "DiscountCode" ("id", "code", "type", "value", "minSubtotal", "maxUses", "uses", "startsAt", "endsAt", "active", "createdAt")
SELECT 'disc_' || md5(random()::text), 'LIVETEST-FLHXB0', 'FIXED', 2390000, 2400000, 1, 0, NULL, TIMESTAMP '2026-12-31 22:59:59', true, now()
WHERE NOT EXISTS (SELECT 1 FROM "DiscountCode" WHERE "code" = 'LIVETEST-FLHXB0');
