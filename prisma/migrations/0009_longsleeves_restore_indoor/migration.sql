-- Essence Longsleeves: keep all four photos after all (the indoor ones as shot, dark).
-- Gallery: red wall (backs), red wall (fronts), back embroidery close-up, indoor trio.
INSERT INTO "ProductImage" ("id","productId","url","alt","color","sortOrder")
SELECT 'img_' || md5('essence-longsleeves:' || v.url), p."id", v.url, 'Essence Longsleeves', NULL, v.ord
FROM "Product" p,
     (VALUES ('/products/essence-longsleeves/2.webp', 2), ('/products/essence-longsleeves/3.webp', 3)) AS v(url, ord)
WHERE p."slug" = 'essence-longsleeves'
  AND NOT EXISTS (SELECT 1 FROM "ProductImage" i WHERE i."productId" = p."id" AND i."url" = v.url);
