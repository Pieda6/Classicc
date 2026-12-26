-- ESSENCE SET: the client's new crouching shot replaces the old main photo (stays first).
UPDATE "ProductImage" SET "url" = '/products/essence-set/5.webp'
WHERE "url" = '/products/essence-set/1.webp'
  AND "productId" = (SELECT "id" FROM "Product" WHERE "slug" = 'essence-set');
