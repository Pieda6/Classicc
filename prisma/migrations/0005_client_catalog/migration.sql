-- The client's real catalogue (see client-assets/CATALOG.md).
-- 1) Hide the sample products the store launched with (kept, not deleted, so any
--    test orders stay intact; remove them from Admin → Products if you like).
UPDATE "Product" SET "active" = false, "featured" = false WHERE "slug" IN ('classic-fleece-pullover-hoodie', 'heavyweight-boxy-tee', 'essential-crewneck-sweatshirt', 'oxford-button-down-shirt', 'suede-trucker-jacket', 'pleated-wide-leg-trousers', 'knit-fairway-cardigan', 'signature-trench-coat', 'satin-slip-midi-dress', 'relaxed-poplin-shirt', 'cropped-crewneck', 'wrap-trench-coat', 'tailored-wide-leg-trousers', 'six-panel-cap', 'canvas-tote-bag', 'leather-court-sneaker');

-- 2) Add the client's products. Skipped if a product with the same slug exists, so
--    edits made in the admin are never overwritten.

-- NAVA
INSERT INTO "Product" ("id","name","slug","description","details","price","gender","featured","active","categoryId","createdAt","updatedAt")
SELECT 'prd_' || md5('classiccc-nava'), 'NAVA', 'nava', 'A short-sleeve zip-front shirt in black, with the CLASSICCC GHOST mark on the chest and the Timeless Elegance print across the back.', NULL, 2700000, 'MEN', true, true,
  (SELECT "id" FROM "Category" WHERE "slug" = 'shirts'), NOW() - interval '0 minutes', NOW()
WHERE NOT EXISTS (SELECT 1 FROM "Product" WHERE "slug" = 'nava');
INSERT INTO "ProductImage" ("id","productId","url","alt","sortOrder")
SELECT 'img_' || md5('nava:/products/nava/1.webp'), p."id", '/products/nava/1.webp', 'NAVA, black — Men', 0
FROM "Product" p WHERE p."id" = 'prd_' || md5('classiccc-nava') AND NOT EXISTS (SELECT 1 FROM "ProductImage" i WHERE i."productId" = p."id" AND i."url" = '/products/nava/1.webp');
INSERT INTO "ProductImage" ("id","productId","url","alt","sortOrder")
SELECT 'img_' || md5('nava:/products/nava/2.webp'), p."id", '/products/nava/2.webp', 'NAVA, black — Men', 1
FROM "Product" p WHERE p."id" = 'prd_' || md5('classiccc-nava') AND NOT EXISTS (SELECT 1 FROM "ProductImage" i WHERE i."productId" = p."id" AND i."url" = '/products/nava/2.webp');
INSERT INTO "ProductImage" ("id","productId","url","alt","sortOrder")
SELECT 'img_' || md5('nava:/products/nava-girlie/2.webp'), p."id", '/products/nava-girlie/2.webp', 'NAVA, black — Men', 2
FROM "Product" p WHERE p."id" = 'prd_' || md5('classiccc-nava') AND NOT EXISTS (SELECT 1 FROM "ProductImage" i WHERE i."productId" = p."id" AND i."url" = '/products/nava-girlie/2.webp');
INSERT INTO "ProductVariant" ("id","productId","size","color","colorHex","stock")
SELECT 'var_' || md5(p."slug" || ':' || s.size), p."id", s.size, 'Black', '#151515', 10
FROM "Product" p, (VALUES ('S'), ('M'), ('L'), ('XL'), ('XXL')) AS s(size)
WHERE p."id" = 'prd_' || md5('classiccc-nava') ON CONFLICT ("productId","size","color") DO NOTHING;

-- NAVA Girlie
INSERT INTO "Product" ("id","name","slug","description","details","price","gender","featured","active","categoryId","createdAt","updatedAt")
SELECT 'prd_' || md5('classiccc-nava-girlie'), 'NAVA Girlie', 'nava-girlie', 'A cropped short-sleeve zip-front shirt in black, with the GHOST mark on the chest and a portrait artwork across the front. Made to match NAVA.', NULL, 2400000, 'WOMEN', true, true,
  (SELECT "id" FROM "Category" WHERE "slug" = 'shirts'), NOW() - interval '1 minutes', NOW()
WHERE NOT EXISTS (SELECT 1 FROM "Product" WHERE "slug" = 'nava-girlie');
INSERT INTO "ProductImage" ("id","productId","url","alt","sortOrder")
SELECT 'img_' || md5('nava-girlie:/products/nava-girlie/1.webp'), p."id", '/products/nava-girlie/1.webp', 'NAVA Girlie, black — Women', 0
FROM "Product" p WHERE p."id" = 'prd_' || md5('classiccc-nava-girlie') AND NOT EXISTS (SELECT 1 FROM "ProductImage" i WHERE i."productId" = p."id" AND i."url" = '/products/nava-girlie/1.webp');
INSERT INTO "ProductImage" ("id","productId","url","alt","sortOrder")
SELECT 'img_' || md5('nava-girlie:/products/nava-girlie/2.webp'), p."id", '/products/nava-girlie/2.webp', 'NAVA Girlie, black — Women', 1
FROM "Product" p WHERE p."id" = 'prd_' || md5('classiccc-nava-girlie') AND NOT EXISTS (SELECT 1 FROM "ProductImage" i WHERE i."productId" = p."id" AND i."url" = '/products/nava-girlie/2.webp');
INSERT INTO "ProductVariant" ("id","productId","size","color","colorHex","stock")
SELECT 'var_' || md5(p."slug" || ':' || s.size), p."id", s.size, 'Black', '#151515', 10
FROM "Product" p, (VALUES ('S'), ('M'), ('L'), ('XL'), ('XXL')) AS s(size)
WHERE p."id" = 'prd_' || md5('classiccc-nava-girlie') ON CONFLICT ("productId","size","color") DO NOTHING;

-- ARIS
INSERT INTO "Product" ("id","name","slug","description","details","price","gender","featured","active","categoryId","createdAt","updatedAt")
SELECT 'prd_' || md5('classiccc-aris'), 'ARIS', 'aris', 'A short-sleeve camp-collar shirt in clean white, finished with the CLASSICCC GHOST mark on the chest.', NULL, 2700000, 'MEN', true, true,
  (SELECT "id" FROM "Category" WHERE "slug" = 'shirts'), NOW() - interval '2 minutes', NOW()
WHERE NOT EXISTS (SELECT 1 FROM "Product" WHERE "slug" = 'aris');
INSERT INTO "ProductImage" ("id","productId","url","alt","sortOrder")
SELECT 'img_' || md5('aris:/products/aris/1.webp'), p."id", '/products/aris/1.webp', 'ARIS, white — Men', 0
FROM "Product" p WHERE p."id" = 'prd_' || md5('classiccc-aris') AND NOT EXISTS (SELECT 1 FROM "ProductImage" i WHERE i."productId" = p."id" AND i."url" = '/products/aris/1.webp');
INSERT INTO "ProductImage" ("id","productId","url","alt","sortOrder")
SELECT 'img_' || md5('aris:/products/aris/2.webp'), p."id", '/products/aris/2.webp', 'ARIS, white — Men', 1
FROM "Product" p WHERE p."id" = 'prd_' || md5('classiccc-aris') AND NOT EXISTS (SELECT 1 FROM "ProductImage" i WHERE i."productId" = p."id" AND i."url" = '/products/aris/2.webp');
INSERT INTO "ProductVariant" ("id","productId","size","color","colorHex","stock")
SELECT 'var_' || md5(p."slug" || ':' || s.size), p."id", s.size, 'White', '#F4F2EC', 10
FROM "Product" p, (VALUES ('S'), ('M'), ('L'), ('XL'), ('XXL')) AS s(size)
WHERE p."id" = 'prd_' || md5('classiccc-aris') ON CONFLICT ("productId","size","color") DO NOTHING;

-- ARIS Girlie
INSERT INTO "Product" ("id","name","slug","description","details","price","gender","featured","active","categoryId","createdAt","updatedAt")
SELECT 'prd_' || md5('classiccc-aris-girlie'), 'ARIS Girlie', 'aris-girlie', 'A cropped short-sleeve camp-collar shirt in white, with the GHOST mark on the chest and an ink-style artwork across the front.', NULL, 2400000, 'WOMEN', true, true,
  (SELECT "id" FROM "Category" WHERE "slug" = 'shirts'), NOW() - interval '3 minutes', NOW()
WHERE NOT EXISTS (SELECT 1 FROM "Product" WHERE "slug" = 'aris-girlie');
INSERT INTO "ProductImage" ("id","productId","url","alt","sortOrder")
SELECT 'img_' || md5('aris-girlie:/products/aris-girlie/1.webp'), p."id", '/products/aris-girlie/1.webp', 'ARIS Girlie, white — Women', 0
FROM "Product" p WHERE p."id" = 'prd_' || md5('classiccc-aris-girlie') AND NOT EXISTS (SELECT 1 FROM "ProductImage" i WHERE i."productId" = p."id" AND i."url" = '/products/aris-girlie/1.webp');
INSERT INTO "ProductImage" ("id","productId","url","alt","sortOrder")
SELECT 'img_' || md5('aris-girlie:/products/aris-girlie/2.webp'), p."id", '/products/aris-girlie/2.webp', 'ARIS Girlie, white — Women', 1
FROM "Product" p WHERE p."id" = 'prd_' || md5('classiccc-aris-girlie') AND NOT EXISTS (SELECT 1 FROM "ProductImage" i WHERE i."productId" = p."id" AND i."url" = '/products/aris-girlie/2.webp');
INSERT INTO "ProductVariant" ("id","productId","size","color","colorHex","stock")
SELECT 'var_' || md5(p."slug" || ':' || s.size), p."id", s.size, 'White', '#F4F2EC', 10
FROM "Product" p, (VALUES ('S'), ('M'), ('L'), ('XL'), ('XXL')) AS s(size)
WHERE p."id" = 'prd_' || md5('classiccc-aris-girlie') ON CONFLICT ("productId","size","color") DO NOTHING;

-- MAEVA
INSERT INTO "Product" ("id","name","slug","description","details","price","gender","featured","active","categoryId","createdAt","updatedAt")
SELECT 'prd_' || md5('classiccc-maeva'), 'MAEVA', 'maeva', 'A short-sleeve camp-collar shirt in blue, with the GHOST mark on the chest and the Timeless Elegance print across the back.', NULL, 2700000, 'MEN', true, true,
  (SELECT "id" FROM "Category" WHERE "slug" = 'shirts'), NOW() - interval '4 minutes', NOW()
WHERE NOT EXISTS (SELECT 1 FROM "Product" WHERE "slug" = 'maeva');
INSERT INTO "ProductImage" ("id","productId","url","alt","sortOrder")
SELECT 'img_' || md5('maeva:/products/maeva/1.webp'), p."id", '/products/maeva/1.webp', 'MAEVA, blue — Men', 0
FROM "Product" p WHERE p."id" = 'prd_' || md5('classiccc-maeva') AND NOT EXISTS (SELECT 1 FROM "ProductImage" i WHERE i."productId" = p."id" AND i."url" = '/products/maeva/1.webp');
INSERT INTO "ProductImage" ("id","productId","url","alt","sortOrder")
SELECT 'img_' || md5('maeva:/products/maeva/2.webp'), p."id", '/products/maeva/2.webp', 'MAEVA, blue — Men', 1
FROM "Product" p WHERE p."id" = 'prd_' || md5('classiccc-maeva') AND NOT EXISTS (SELECT 1 FROM "ProductImage" i WHERE i."productId" = p."id" AND i."url" = '/products/maeva/2.webp');
INSERT INTO "ProductVariant" ("id","productId","size","color","colorHex","stock")
SELECT 'var_' || md5(p."slug" || ':' || s.size), p."id", s.size, 'Blue', '#4A8FD6', 10
FROM "Product" p, (VALUES ('S'), ('M'), ('L'), ('XL'), ('XXL')) AS s(size)
WHERE p."id" = 'prd_' || md5('classiccc-maeva') ON CONFLICT ("productId","size","color") DO NOTHING;

-- MAEVA Girlie
INSERT INTO "Product" ("id","name","slug","description","details","price","gender","featured","active","categoryId","createdAt","updatedAt")
SELECT 'prd_' || md5('classiccc-maeva-girlie'), 'MAEVA Girlie', 'maeva-girlie', 'A short-sleeve camp-collar shirt in blue, with the GHOST mark on the chest and ELEGANTIA AETERNA arched across the back.', NULL, 2400000, 'WOMEN', true, true,
  (SELECT "id" FROM "Category" WHERE "slug" = 'shirts'), NOW() - interval '5 minutes', NOW()
WHERE NOT EXISTS (SELECT 1 FROM "Product" WHERE "slug" = 'maeva-girlie');
INSERT INTO "ProductImage" ("id","productId","url","alt","sortOrder")
SELECT 'img_' || md5('maeva-girlie:/products/maeva-girlie/2.webp'), p."id", '/products/maeva-girlie/2.webp', 'MAEVA Girlie, blue — Women', 0
FROM "Product" p WHERE p."id" = 'prd_' || md5('classiccc-maeva-girlie') AND NOT EXISTS (SELECT 1 FROM "ProductImage" i WHERE i."productId" = p."id" AND i."url" = '/products/maeva-girlie/2.webp');
INSERT INTO "ProductImage" ("id","productId","url","alt","sortOrder")
SELECT 'img_' || md5('maeva-girlie:/products/maeva-girlie/1.webp'), p."id", '/products/maeva-girlie/1.webp', 'MAEVA Girlie, blue — Women', 1
FROM "Product" p WHERE p."id" = 'prd_' || md5('classiccc-maeva-girlie') AND NOT EXISTS (SELECT 1 FROM "ProductImage" i WHERE i."productId" = p."id" AND i."url" = '/products/maeva-girlie/1.webp');
INSERT INTO "ProductVariant" ("id","productId","size","color","colorHex","stock")
SELECT 'var_' || md5(p."slug" || ':' || s.size), p."id", s.size, 'Blue', '#4A8FD6', 10
FROM "Product" p, (VALUES ('S'), ('M'), ('L'), ('XL'), ('XXL')) AS s(size)
WHERE p."id" = 'prd_' || md5('classiccc-maeva-girlie') ON CONFLICT ("productId","size","color") DO NOTHING;

-- AVALON
INSERT INTO "Product" ("id","name","slug","description","details","price","gender","featured","active","categoryId","createdAt","updatedAt")
SELECT 'prd_' || md5('classiccc-avalon'), 'AVALON', 'avalon', 'A short-sleeve zip-front shirt in plum, with the CLASSICCC GHOST mark on the chest.', NULL, 2700000, 'MEN', true, true,
  (SELECT "id" FROM "Category" WHERE "slug" = 'shirts'), NOW() - interval '6 minutes', NOW()
WHERE NOT EXISTS (SELECT 1 FROM "Product" WHERE "slug" = 'avalon');
INSERT INTO "ProductImage" ("id","productId","url","alt","sortOrder")
SELECT 'img_' || md5('avalon:/products/avalon/1.webp'), p."id", '/products/avalon/1.webp', 'AVALON, plum — Men', 0
FROM "Product" p WHERE p."id" = 'prd_' || md5('classiccc-avalon') AND NOT EXISTS (SELECT 1 FROM "ProductImage" i WHERE i."productId" = p."id" AND i."url" = '/products/avalon/1.webp');
INSERT INTO "ProductVariant" ("id","productId","size","color","colorHex","stock")
SELECT 'var_' || md5(p."slug" || ':' || s.size), p."id", s.size, 'Plum', '#7A2E5A', 10
FROM "Product" p, (VALUES ('S'), ('M'), ('L'), ('XL'), ('XXL')) AS s(size)
WHERE p."id" = 'prd_' || md5('classiccc-avalon') ON CONFLICT ("productId","size","color") DO NOTHING;

-- AVALON Girlie
INSERT INTO "Product" ("id","name","slug","description","details","price","gender","featured","active","categoryId","createdAt","updatedAt")
SELECT 'prd_' || md5('classiccc-avalon-girlie'), 'AVALON Girlie', 'avalon-girlie', 'A cropped short-sleeve zip-front shirt in plum, with the GHOST mark on the chest. Made to match AVALON.', NULL, 2400000, 'WOMEN', true, true,
  (SELECT "id" FROM "Category" WHERE "slug" = 'shirts'), NOW() - interval '7 minutes', NOW()
WHERE NOT EXISTS (SELECT 1 FROM "Product" WHERE "slug" = 'avalon-girlie');
INSERT INTO "ProductImage" ("id","productId","url","alt","sortOrder")
SELECT 'img_' || md5('avalon-girlie:/products/avalon-girlie/1.webp'), p."id", '/products/avalon-girlie/1.webp', 'AVALON Girlie, plum — Women', 0
FROM "Product" p WHERE p."id" = 'prd_' || md5('classiccc-avalon-girlie') AND NOT EXISTS (SELECT 1 FROM "ProductImage" i WHERE i."productId" = p."id" AND i."url" = '/products/avalon-girlie/1.webp');
INSERT INTO "ProductImage" ("id","productId","url","alt","sortOrder")
SELECT 'img_' || md5('avalon-girlie:/products/avalon-girlie/2.webp'), p."id", '/products/avalon-girlie/2.webp', 'AVALON Girlie, plum — Women', 1
FROM "Product" p WHERE p."id" = 'prd_' || md5('classiccc-avalon-girlie') AND NOT EXISTS (SELECT 1 FROM "ProductImage" i WHERE i."productId" = p."id" AND i."url" = '/products/avalon-girlie/2.webp');
INSERT INTO "ProductVariant" ("id","productId","size","color","colorHex","stock")
SELECT 'var_' || md5(p."slug" || ':' || s.size), p."id", s.size, 'Plum', '#7A2E5A', 10
FROM "Product" p, (VALUES ('S'), ('M'), ('L'), ('XL'), ('XXL')) AS s(size)
WHERE p."id" = 'prd_' || md5('classiccc-avalon-girlie') ON CONFLICT ("productId","size","color") DO NOTHING;
