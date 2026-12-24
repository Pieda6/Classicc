-- Codes can be limited to one delivery state, and a new PAY_TOTAL type makes the
-- customer pay exactly the code's value, delivery included.
ALTER TABLE "DiscountCode" ADD COLUMN "onlyState" TEXT;

-- One-time live payment test for the owner: delivery to Edo, ₦100 in total.
INSERT INTO "DiscountCode" ("id","code","type","value","minSubtotal","maxUses","uses","endsAt","active","onlyState","createdAt")
SELECT 'disc_'||md5(random()::text), 'EDOTEST-SOD0HU', 'PAY_TOTAL', 10000, 0, 1, 0, '2026-12-31 22:59:59', true, 'Edo', NOW()
WHERE NOT EXISTS (SELECT 1 FROM "DiscountCode" WHERE "code" = 'EDOTEST-SOD0HU');

-- The earlier test code didn't cover delivery; switch it off if it was never used.
UPDATE "DiscountCode" SET "active" = false WHERE "code" = 'LIVETEST-FLHXB0' AND "uses" = 0;
