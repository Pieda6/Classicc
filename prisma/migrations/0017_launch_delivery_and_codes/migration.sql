-- Delivery prices from the owner: Edo (incl. Ekpoma) ₦3,000, every other state ₦6,000.
UPDATE "DeliveryZone" SET "fee" = 600000 WHERE "state" IS NOT NULL AND "state" <> 'Edo' AND "name" <> 'Store pickup — Lekki';
UPDATE "DeliveryZone" SET "fee" = 300000 WHERE "state" = 'Edo';
INSERT INTO "DeliveryZone" ("id","name","state","fee","eta","active","sortOrder")
SELECT 'zone_'||md5(random()::text), 'Edo — Ekpoma', 'Edo', 300000, COALESCE((SELECT "eta" FROM "DeliveryZone" WHERE "name" = 'Edo' LIMIT 1), '1–3 business days'), true,
       COALESCE((SELECT "sortOrder" FROM "DeliveryZone" WHERE "name" = 'Edo' LIMIT 1), 9)
WHERE NOT EXISTS (SELECT 1 FROM "DeliveryZone" WHERE "name" = 'Edo — Ekpoma');
-- Every state is offered at checkout (the old Lekki store pickup stays off).
UPDATE "DeliveryZone" SET "active" = true WHERE "state" IS NOT NULL AND "name" <> 'Store pickup — Lekki';

-- The payment-test codes are no longer needed.
DELETE FROM "DiscountCode" WHERE "code" IN ('EDOTEST-SOD0HU', 'LIVETEST-FLHXB0');

-- 20 one-time launch codes for the owner to hand out: ₦2,500, ₦3,000 or ₦6,000 off.
INSERT INTO "DiscountCode" ("id","code","type","value","minSubtotal","maxUses","uses","active","createdAt") VALUES
  ('disc_'||md5(random()::text), 'CCC-3TMKW', 'FIXED', 600000, 0, 1, 0, true, NOW()),
  ('disc_'||md5(random()::text), 'CCC-4XNDA', 'FIXED', 300000, 0, 1, 0, true, NOW()),
  ('disc_'||md5(random()::text), 'CCC-5G6BW', 'FIXED', 250000, 0, 1, 0, true, NOW()),
  ('disc_'||md5(random()::text), 'CCC-78F92', 'FIXED', 250000, 0, 1, 0, true, NOW()),
  ('disc_'||md5(random()::text), 'CCC-A343B', 'FIXED', 600000, 0, 1, 0, true, NOW()),
  ('disc_'||md5(random()::text), 'CCC-B5DYD', 'FIXED', 250000, 0, 1, 0, true, NOW()),
  ('disc_'||md5(random()::text), 'CCC-DT6M2', 'FIXED', 600000, 0, 1, 0, true, NOW()),
  ('disc_'||md5(random()::text), 'CCC-E4Y3W', 'FIXED', 250000, 0, 1, 0, true, NOW()),
  ('disc_'||md5(random()::text), 'CCC-F7QQX', 'FIXED', 300000, 0, 1, 0, true, NOW()),
  ('disc_'||md5(random()::text), 'CCC-GAWSK', 'FIXED', 250000, 0, 1, 0, true, NOW()),
  ('disc_'||md5(random()::text), 'CCC-GF754', 'FIXED', 300000, 0, 1, 0, true, NOW()),
  ('disc_'||md5(random()::text), 'CCC-J9T4H', 'FIXED', 300000, 0, 1, 0, true, NOW()),
  ('disc_'||md5(random()::text), 'CCC-JMKG7', 'FIXED', 250000, 0, 1, 0, true, NOW()),
  ('disc_'||md5(random()::text), 'CCC-KUHRD', 'FIXED', 300000, 0, 1, 0, true, NOW()),
  ('disc_'||md5(random()::text), 'CCC-M8VYE', 'FIXED', 300000, 0, 1, 0, true, NOW()),
  ('disc_'||md5(random()::text), 'CCC-P38R7', 'FIXED', 600000, 0, 1, 0, true, NOW()),
  ('disc_'||md5(random()::text), 'CCC-PE8SF', 'FIXED', 600000, 0, 1, 0, true, NOW()),
  ('disc_'||md5(random()::text), 'CCC-V2FJ7', 'FIXED', 600000, 0, 1, 0, true, NOW()),
  ('disc_'||md5(random()::text), 'CCC-VZ94D', 'FIXED', 300000, 0, 1, 0, true, NOW()),
  ('disc_'||md5(random()::text), 'CCC-WMZB3', 'FIXED', 250000, 0, 1, 0, true, NOW())
ON CONFLICT ("code") DO NOTHING;
