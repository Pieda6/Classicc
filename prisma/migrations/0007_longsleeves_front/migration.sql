-- Essence Longsleeves: add the client's front view of all three as the second photo.
-- Gallery order becomes: red wall (backs), red wall (fronts), back embroidery close-up, indoor trio.
INSERT INTO "ProductImage" ("id","productId","url","alt","color","sortOrder")
SELECT 'img_' || md5('essence-longsleeves:/products/essence-longsleeves/4.webp'), p."id", '/products/essence-longsleeves/4.webp', 'Essence Longsleeves', NULL, 1
FROM "Product" p
WHERE p."slug" = 'essence-longsleeves'
  AND NOT EXISTS (SELECT 1 FROM "ProductImage" i WHERE i."productId" = p."id" AND i."url" = '/products/essence-longsleeves/4.webp');

UPDATE "ProductImage" i SET "sortOrder" = CASE i."url"
    WHEN '/products/essence-longsleeves/1.webp' THEN 0
    WHEN '/products/essence-longsleeves/4.webp' THEN 1
    WHEN '/products/essence-longsleeves/2.webp' THEN 2
    WHEN '/products/essence-longsleeves/3.webp' THEN 3
  END
FROM "Product" p
WHERE i."productId" = p."id" AND p."slug" = 'essence-longsleeves'
  AND i."url" IN ('/products/essence-longsleeves/1.webp','/products/essence-longsleeves/2.webp','/products/essence-longsleeves/3.webp','/products/essence-longsleeves/4.webp');
