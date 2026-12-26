-- Essence Longsleeves: the client's new indoor photo replaces the dark indoor one (4th photo).
UPDATE "ProductImage" SET "url" = '/products/essence-longsleeves/5.webp'
WHERE "url" = '/products/essence-longsleeves/3.webp'
  AND "productId" = (SELECT "id" FROM "Product" WHERE "slug" = 'essence-longsleeves');
