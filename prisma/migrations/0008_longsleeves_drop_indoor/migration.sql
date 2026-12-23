-- Essence Longsleeves: the client replaced the two indoor photos with the front view.
-- Gallery is now: red wall (backs), red wall (fronts).
DELETE FROM "ProductImage" i USING "Product" p
WHERE i."productId" = p."id" AND p."slug" = 'essence-longsleeves'
  AND i."url" IN ('/products/essence-longsleeves/2.webp', '/products/essence-longsleeves/3.webp');
