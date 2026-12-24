-- Essence Baggy Joggers, sold on their own (also part of the ESSENCE SET).
INSERT INTO "Product" ("id","name","slug","description","details","price","gender","featured","active","categoryId","createdAt","updatedAt")
SELECT 'prd_' || md5('classiccc-essence-joggers'), 'Essence Baggy Joggers', 'essence-joggers',
  'The baggy navy blue joggers from the ESSENCE SET, carrying the CCC logo — sold on their own.', NULL,
  3600000, 'MEN', false, true, (SELECT "id" FROM "Category" WHERE "slug" = 'trousers'), NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM "Product" WHERE "slug" = 'essence-joggers');

INSERT INTO "ProductImage" ("id","productId","url","alt","color","sortOrder")
SELECT 'img_' || md5('essence-joggers:/products/essence-joggers/1.webp'), p."id", '/products/essence-joggers/1.webp', 'Essence Baggy Joggers', NULL, 0
FROM "Product" p WHERE p."slug" = 'essence-joggers'
  AND NOT EXISTS (SELECT 1 FROM "ProductImage" i WHERE i."productId" = p."id" AND i."url" = '/products/essence-joggers/1.webp');

INSERT INTO "ProductVariant" ("id","productId","size","color","colorHex","stock")
SELECT 'var_' || md5(p."slug" || ':Navy:' || s.size), p."id", s.size, 'Navy', '#1F2A44', 10
FROM "Product" p, (VALUES ('S'), ('M'), ('L'), ('XL'), ('XXL')) AS s(size)
WHERE p."slug" = 'essence-joggers' ON CONFLICT ("productId","size","color") DO NOTHING;
