-- Three more FLOWY photos from the client (lossless crops, no edits).
INSERT INTO "ProductImage" ("id","productId","url","alt","color","sortOrder")
SELECT 'img_' || md5('classiccc-flowy:/products/classiccc-flowy/6.webp'), p."id", '/products/classiccc-flowy/6.webp', 'CLASSICCC FLOWY', NULL, 5
FROM "Product" p WHERE p."slug" = 'classiccc-flowy'
  AND NOT EXISTS (SELECT 1 FROM "ProductImage" x WHERE x."productId" = p."id" AND x."url" = '/products/classiccc-flowy/6.webp');
INSERT INTO "ProductImage" ("id","productId","url","alt","color","sortOrder")
SELECT 'img_' || md5('classiccc-flowy:/products/classiccc-flowy/7.webp'), p."id", '/products/classiccc-flowy/7.webp', 'CLASSICCC FLOWY', NULL, 6
FROM "Product" p WHERE p."slug" = 'classiccc-flowy'
  AND NOT EXISTS (SELECT 1 FROM "ProductImage" x WHERE x."productId" = p."id" AND x."url" = '/products/classiccc-flowy/7.webp');
INSERT INTO "ProductImage" ("id","productId","url","alt","color","sortOrder")
SELECT 'img_' || md5('classiccc-flowy:/products/classiccc-flowy/8.webp'), p."id", '/products/classiccc-flowy/8.webp', 'CLASSICCC FLOWY', NULL, 7
FROM "Product" p WHERE p."slug" = 'classiccc-flowy'
  AND NOT EXISTS (SELECT 1 FROM "ProductImage" x WHERE x."productId" = p."id" AND x."url" = '/products/classiccc-flowy/8.webp');
