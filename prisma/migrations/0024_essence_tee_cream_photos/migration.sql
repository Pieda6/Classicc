-- Essence Tee: two more cream photos from the client.
INSERT INTO "ProductImage" ("id","productId","url","alt","color","sortOrder")
SELECT 'img_' || md5('essence-tee:/products/essence-tee/4.webp'), p."id", '/products/essence-tee/4.webp', 'Essence Tee in cream', 'Cream', 3
FROM "Product" p WHERE p."slug" = 'essence-tee'
  AND NOT EXISTS (SELECT 1 FROM "ProductImage" x WHERE x."productId" = p."id" AND x."url" = '/products/essence-tee/4.webp');
INSERT INTO "ProductImage" ("id","productId","url","alt","color","sortOrder")
SELECT 'img_' || md5('essence-tee:/products/essence-tee/5.webp'), p."id", '/products/essence-tee/5.webp', 'Essence Tee in cream', 'Cream', 4
FROM "Product" p WHERE p."slug" = 'essence-tee'
  AND NOT EXISTS (SELECT 1 FROM "ProductImage" x WHERE x."productId" = p."id" AND x."url" = '/products/essence-tee/5.webp');
