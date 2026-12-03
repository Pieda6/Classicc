-- Delivery times from the brand owner: 1–5 working days locally (Lagos),
-- 1–7 working days anywhere else in Nigeria. Only rows still showing the
-- original sample times are changed, so edits made in Admin → Delivery stay.
UPDATE "DeliveryZone" SET "eta" = '1–5 working days'
  WHERE "state" = 'Lagos' AND "eta" LIKE '%business days';
UPDATE "DeliveryZone" SET "eta" = '1–7 working days'
  WHERE ("state" IS NULL OR "state" <> 'Lagos') AND "eta" LIKE '%business days';

-- No pickup address has been given yet, so hide the sample "Store pickup —
-- Lekki" option (it can be switched back on in Admin → Delivery).
UPDATE "DeliveryZone" SET "active" = false WHERE "name" = 'Store pickup — Lekki' AND "fee" = 0;
