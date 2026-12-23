-- Remove the template's sample products (hidden since 0005, but still shown in Admin and
-- counted in Inventory and Low stock). Only these 16 slugs, and only while their photos are
-- still the template's drawings, so a real product that later reuses a slug is never touched.
-- Their photos and sizes go with them (ON DELETE CASCADE). Past orders keep their line items
-- (name, size, price); the link to the deleted product is cleared (ON DELETE SET NULL), and
-- the drawing thumbnail is dropped because the files are removed too.

UPDATE "OrderItem" SET "image" = NULL WHERE "image" LIKE '/products/%.svg';

DELETE FROM "Product" p
WHERE p."slug" IN (
  'classic-fleece-pullover-hoodie', 'heavyweight-boxy-tee', 'essential-crewneck-sweatshirt',
  'oxford-button-down-shirt', 'suede-trucker-jacket', 'pleated-wide-leg-trousers',
  'knit-fairway-cardigan', 'signature-trench-coat', 'satin-slip-midi-dress',
  'relaxed-poplin-shirt', 'cropped-crewneck', 'wrap-trench-coat',
  'tailored-wide-leg-trousers', 'six-panel-cap', 'canvas-tote-bag', 'leather-court-sneaker'
)
AND NOT EXISTS (
  SELECT 1 FROM "ProductImage" i WHERE i."productId" = p."id" AND i."url" NOT LIKE '/products/%.svg'
);
