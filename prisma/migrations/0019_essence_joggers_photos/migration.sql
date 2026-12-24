-- Two more photos of the Essence Baggy Joggers from the client.
INSERT INTO "ProductImage" ("id","productId","url","alt","color","sortOrder")
SELECT 'img_' || md5('essence-joggers:/products/essence-joggers/2.webp'), p."id", '/products/essence-joggers/2.webp', 'Essence Baggy Joggers', NULL, 1
FROM "Product" p WHERE p."slug" = 'essence-joggers'
  AND NOT EXISTS (SELECT 1 FROM "ProductImage" x WHERE x."productId" = p."id" AND x."url" = '/products/essence-joggers/2.webp');
INSERT INTO "ProductImage" ("id","productId","url","alt","color","sortOrder")
SELECT 'img_' || md5('essence-joggers:/products/essence-joggers/3.webp'), p."id", '/products/essence-joggers/3.webp', 'Essence Baggy Joggers', NULL, 2
FROM "Product" p WHERE p."slug" = 'essence-joggers'
  AND NOT EXISTS (SELECT 1 FROM "ProductImage" x WHERE x."productId" = p."id" AND x."url" = '/products/essence-joggers/3.webp');
