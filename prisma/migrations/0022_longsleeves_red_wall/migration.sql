-- Essence Longsleeves: one more photo from the client (5th).
INSERT INTO "ProductImage" ("id","productId","url","alt","color","sortOrder")
SELECT 'img_' || md5('essence-longsleeves:/products/essence-longsleeves/6.webp'), p."id", '/products/essence-longsleeves/6.webp', p."name", NULL, 4
FROM "Product" p WHERE p."slug" = 'essence-longsleeves'
  AND NOT EXISTS (SELECT 1 FROM "ProductImage" x WHERE x."productId" = p."id" AND x."url" = '/products/essence-longsleeves/6.webp');
