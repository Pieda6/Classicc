-- The client's second batch (see client-assets/CATALOG.md). Each product is skipped if one
-- with the same slug exists, so edits made in the admin are never overwritten.

-- CLASSICCC FLOWY
INSERT INTO "Product" ("id","name","slug","description","details","price","gender","featured","active","categoryId","createdAt","updatedAt")
SELECT 'prd_' || md5('classiccc-classiccc-flowy'), 'CLASSICCC FLOWY', 'classiccc-flowy', 'A long-sleeve tee in brown, with Beyond The Ordinary across the chest and the CLASSICCC patch on the sleeve.', NULL, 3500000, 'UNISEX', true, true,
  (SELECT "id" FROM "Category" WHERE "slug" = 't-shirts'), NOW() - interval '0 minutes', NOW()
WHERE NOT EXISTS (SELECT 1 FROM "Product" WHERE "slug" = 'classiccc-flowy');
INSERT INTO "ProductImage" ("id","productId","url","alt","color","sortOrder")
SELECT 'img_' || md5('classiccc-flowy:/products/classiccc-flowy/1.webp'), p."id", '/products/classiccc-flowy/1.webp', 'CLASSICCC FLOWY', NULL, 0
FROM "Product" p WHERE p."id" = 'prd_' || md5('classiccc-classiccc-flowy') AND NOT EXISTS (SELECT 1 FROM "ProductImage" i WHERE i."productId" = p."id" AND i."url" = '/products/classiccc-flowy/1.webp');
INSERT INTO "ProductImage" ("id","productId","url","alt","color","sortOrder")
SELECT 'img_' || md5('classiccc-flowy:/products/classiccc-flowy/2.webp'), p."id", '/products/classiccc-flowy/2.webp', 'CLASSICCC FLOWY', NULL, 1
FROM "Product" p WHERE p."id" = 'prd_' || md5('classiccc-classiccc-flowy') AND NOT EXISTS (SELECT 1 FROM "ProductImage" i WHERE i."productId" = p."id" AND i."url" = '/products/classiccc-flowy/2.webp');
INSERT INTO "ProductImage" ("id","productId","url","alt","color","sortOrder")
SELECT 'img_' || md5('classiccc-flowy:/products/classiccc-flowy/3.webp'), p."id", '/products/classiccc-flowy/3.webp', 'CLASSICCC FLOWY', NULL, 2
FROM "Product" p WHERE p."id" = 'prd_' || md5('classiccc-classiccc-flowy') AND NOT EXISTS (SELECT 1 FROM "ProductImage" i WHERE i."productId" = p."id" AND i."url" = '/products/classiccc-flowy/3.webp');
INSERT INTO "ProductImage" ("id","productId","url","alt","color","sortOrder")
SELECT 'img_' || md5('classiccc-flowy:/products/classiccc-flowy/4.webp'), p."id", '/products/classiccc-flowy/4.webp', 'CLASSICCC FLOWY', NULL, 3
FROM "Product" p WHERE p."id" = 'prd_' || md5('classiccc-classiccc-flowy') AND NOT EXISTS (SELECT 1 FROM "ProductImage" i WHERE i."productId" = p."id" AND i."url" = '/products/classiccc-flowy/4.webp');
INSERT INTO "ProductImage" ("id","productId","url","alt","color","sortOrder")
SELECT 'img_' || md5('classiccc-flowy:/products/classiccc-flowy/5.webp'), p."id", '/products/classiccc-flowy/5.webp', 'CLASSICCC FLOWY', NULL, 4
FROM "Product" p WHERE p."id" = 'prd_' || md5('classiccc-classiccc-flowy') AND NOT EXISTS (SELECT 1 FROM "ProductImage" i WHERE i."productId" = p."id" AND i."url" = '/products/classiccc-flowy/5.webp');
INSERT INTO "ProductVariant" ("id","productId","size","color","colorHex","stock")
SELECT 'var_' || md5(p."slug" || ':' || 'Brown' || ':' || s.size), p."id", s.size, 'Brown', '#4A2E25', 10
FROM "Product" p, (VALUES ('S'), ('M'), ('L'), ('XL'), ('XXL')) AS s(size)
WHERE p."id" = 'prd_' || md5('classiccc-classiccc-flowy') ON CONFLICT ("productId","size","color") DO NOTHING;

-- The ESSENCE SET (Tee & Joggers)
INSERT INTO "Product" ("id","name","slug","description","details","price","gender","featured","active","categoryId","createdAt","updatedAt")
SELECT 'prd_' || md5('classiccc-essence-set'), 'The ESSENCE SET (Tee & Joggers)', 'essence-set', 'The Essence Tee and joggers, made to be worn together: a white ringer tee with navy trim and the arched CLASSICCC DAL. 26 print, with navy joggers carrying the CCC logo.', NULL, 5800000, 'MEN', true, true,
  (SELECT "id" FROM "Category" WHERE "slug" = 'co-ord-sets'), NOW() - interval '1 minutes', NOW()
WHERE NOT EXISTS (SELECT 1 FROM "Product" WHERE "slug" = 'essence-set');
INSERT INTO "ProductImage" ("id","productId","url","alt","color","sortOrder")
SELECT 'img_' || md5('essence-set:/products/essence-set/1.webp'), p."id", '/products/essence-set/1.webp', 'The ESSENCE SET (Tee & Joggers)', NULL, 0
FROM "Product" p WHERE p."id" = 'prd_' || md5('classiccc-essence-set') AND NOT EXISTS (SELECT 1 FROM "ProductImage" i WHERE i."productId" = p."id" AND i."url" = '/products/essence-set/1.webp');
INSERT INTO "ProductImage" ("id","productId","url","alt","color","sortOrder")
SELECT 'img_' || md5('essence-set:/products/essence-set/2.webp'), p."id", '/products/essence-set/2.webp', 'The ESSENCE SET (Tee & Joggers)', NULL, 1
FROM "Product" p WHERE p."id" = 'prd_' || md5('classiccc-essence-set') AND NOT EXISTS (SELECT 1 FROM "ProductImage" i WHERE i."productId" = p."id" AND i."url" = '/products/essence-set/2.webp');
INSERT INTO "ProductImage" ("id","productId","url","alt","color","sortOrder")
SELECT 'img_' || md5('essence-set:/products/essence-set/3.webp'), p."id", '/products/essence-set/3.webp', 'The ESSENCE SET (Tee & Joggers)', NULL, 2
FROM "Product" p WHERE p."id" = 'prd_' || md5('classiccc-essence-set') AND NOT EXISTS (SELECT 1 FROM "ProductImage" i WHERE i."productId" = p."id" AND i."url" = '/products/essence-set/3.webp');
INSERT INTO "ProductImage" ("id","productId","url","alt","color","sortOrder")
SELECT 'img_' || md5('essence-set:/products/essence-set/4.webp'), p."id", '/products/essence-set/4.webp', 'The ESSENCE SET (Tee & Joggers)', NULL, 3
FROM "Product" p WHERE p."id" = 'prd_' || md5('classiccc-essence-set') AND NOT EXISTS (SELECT 1 FROM "ProductImage" i WHERE i."productId" = p."id" AND i."url" = '/products/essence-set/4.webp');
INSERT INTO "ProductVariant" ("id","productId","size","color","colorHex","stock")
SELECT 'var_' || md5(p."slug" || ':' || 'White & Navy' || ':' || s.size), p."id", s.size, 'White & Navy', '#1F2A44', 10
FROM "Product" p, (VALUES ('S'), ('M'), ('L'), ('XL'), ('XXL')) AS s(size)
WHERE p."id" = 'prd_' || md5('classiccc-essence-set') ON CONFLICT ("productId","size","color") DO NOTHING;

-- Essence Tee
INSERT INTO "Product" ("id","name","slug","description","details","price","gender","featured","active","categoryId","createdAt","updatedAt")
SELECT 'prd_' || md5('classiccc-essence-tee'), 'Essence Tee', 'essence-tee', 'A ringer tee with the arched CLASSICCC DAL. 26 print on the chest. In white with navy trim, or cream with brown trim.', NULL, 2600000, 'UNISEX', true, true,
  (SELECT "id" FROM "Category" WHERE "slug" = 't-shirts'), NOW() - interval '2 minutes', NOW()
WHERE NOT EXISTS (SELECT 1 FROM "Product" WHERE "slug" = 'essence-tee');
INSERT INTO "ProductImage" ("id","productId","url","alt","color","sortOrder")
SELECT 'img_' || md5('essence-tee:/products/essence-tee/1.webp'), p."id", '/products/essence-tee/1.webp', 'Essence Tee, white', 'White', 0
FROM "Product" p WHERE p."id" = 'prd_' || md5('classiccc-essence-tee') AND NOT EXISTS (SELECT 1 FROM "ProductImage" i WHERE i."productId" = p."id" AND i."url" = '/products/essence-tee/1.webp');
INSERT INTO "ProductImage" ("id","productId","url","alt","color","sortOrder")
SELECT 'img_' || md5('essence-tee:/products/essence-tee/2.webp'), p."id", '/products/essence-tee/2.webp', 'Essence Tee, cream', 'Cream', 1
FROM "Product" p WHERE p."id" = 'prd_' || md5('classiccc-essence-tee') AND NOT EXISTS (SELECT 1 FROM "ProductImage" i WHERE i."productId" = p."id" AND i."url" = '/products/essence-tee/2.webp');
INSERT INTO "ProductImage" ("id","productId","url","alt","color","sortOrder")
SELECT 'img_' || md5('essence-tee:/products/essence-tee/3.webp'), p."id", '/products/essence-tee/3.webp', 'Essence Tee, cream', 'Cream', 2
FROM "Product" p WHERE p."id" = 'prd_' || md5('classiccc-essence-tee') AND NOT EXISTS (SELECT 1 FROM "ProductImage" i WHERE i."productId" = p."id" AND i."url" = '/products/essence-tee/3.webp');
INSERT INTO "ProductVariant" ("id","productId","size","color","colorHex","stock")
SELECT 'var_' || md5(p."slug" || ':' || 'White' || ':' || s.size), p."id", s.size, 'White', '#F4F2EC', 10
FROM "Product" p, (VALUES ('S'), ('M'), ('L'), ('XL'), ('XXL')) AS s(size)
WHERE p."id" = 'prd_' || md5('classiccc-essence-tee') ON CONFLICT ("productId","size","color") DO NOTHING;
INSERT INTO "ProductVariant" ("id","productId","size","color","colorHex","stock")
SELECT 'var_' || md5(p."slug" || ':' || 'Cream' || ':' || s.size), p."id", s.size, 'Cream', '#EDE0BF', 10
FROM "Product" p, (VALUES ('S'), ('M'), ('L'), ('XL'), ('XXL')) AS s(size)
WHERE p."id" = 'prd_' || md5('classiccc-essence-tee') ON CONFLICT ("productId","size","color") DO NOTHING;

-- Essence Longsleeves
INSERT INTO "Product" ("id","name","slug","description","details","price","gender","featured","active","categoryId","createdAt","updatedAt")
SELECT 'prd_' || md5('classiccc-essence-longsleeves'), 'Essence Longsleeves', 'essence-longsleeves', 'A pinstripe long-sleeve shirt with Classiccc in script on the chest, and Classiccc, Timeless elegance and Essence across the back.', NULL, 4000000, 'UNISEX', true, true,
  (SELECT "id" FROM "Category" WHERE "slug" = 'shirts'), NOW() - interval '3 minutes', NOW()
WHERE NOT EXISTS (SELECT 1 FROM "Product" WHERE "slug" = 'essence-longsleeves');
INSERT INTO "ProductImage" ("id","productId","url","alt","color","sortOrder")
SELECT 'img_' || md5('essence-longsleeves:/products/essence-longsleeves/1.webp'), p."id", '/products/essence-longsleeves/1.webp', 'Essence Longsleeves', NULL, 0
FROM "Product" p WHERE p."id" = 'prd_' || md5('classiccc-essence-longsleeves') AND NOT EXISTS (SELECT 1 FROM "ProductImage" i WHERE i."productId" = p."id" AND i."url" = '/products/essence-longsleeves/1.webp');
INSERT INTO "ProductImage" ("id","productId","url","alt","color","sortOrder")
SELECT 'img_' || md5('essence-longsleeves:/products/essence-longsleeves/2.webp'), p."id", '/products/essence-longsleeves/2.webp', 'Essence Longsleeves', NULL, 1
FROM "Product" p WHERE p."id" = 'prd_' || md5('classiccc-essence-longsleeves') AND NOT EXISTS (SELECT 1 FROM "ProductImage" i WHERE i."productId" = p."id" AND i."url" = '/products/essence-longsleeves/2.webp');
INSERT INTO "ProductImage" ("id","productId","url","alt","color","sortOrder")
SELECT 'img_' || md5('essence-longsleeves:/products/essence-longsleeves/3.webp'), p."id", '/products/essence-longsleeves/3.webp', 'Essence Longsleeves', NULL, 2
FROM "Product" p WHERE p."id" = 'prd_' || md5('classiccc-essence-longsleeves') AND NOT EXISTS (SELECT 1 FROM "ProductImage" i WHERE i."productId" = p."id" AND i."url" = '/products/essence-longsleeves/3.webp');
INSERT INTO "ProductVariant" ("id","productId","size","color","colorHex","stock")
SELECT 'var_' || md5(p."slug" || ':' || 'Brown pinstripe' || ':' || s.size), p."id", s.size, 'Brown pinstripe', '#4A3236', 10
FROM "Product" p, (VALUES ('S'), ('M'), ('L'), ('XL'), ('XXL')) AS s(size)
WHERE p."id" = 'prd_' || md5('classiccc-essence-longsleeves') ON CONFLICT ("productId","size","color") DO NOTHING;

-- H/E
INSERT INTO "Product" ("id","name","slug","description","details","price","gender","featured","active","categoryId","createdAt","updatedAt")
SELECT 'prd_' || md5('classiccc-h-e'), 'H/E', 'h-e', 'A black tee with CLASSICCC in red across the chest. On the back: Hope Over Elegance, a chess king and a short passage in red.', NULL, 3300000, 'UNISEX', true, true,
  (SELECT "id" FROM "Category" WHERE "slug" = 't-shirts'), NOW() - interval '4 minutes', NOW()
WHERE NOT EXISTS (SELECT 1 FROM "Product" WHERE "slug" = 'h-e');
INSERT INTO "ProductImage" ("id","productId","url","alt","color","sortOrder")
SELECT 'img_' || md5('h-e:/products/h-e/1.webp'), p."id", '/products/h-e/1.webp', 'H/E', NULL, 0
FROM "Product" p WHERE p."id" = 'prd_' || md5('classiccc-h-e') AND NOT EXISTS (SELECT 1 FROM "ProductImage" i WHERE i."productId" = p."id" AND i."url" = '/products/h-e/1.webp');
INSERT INTO "ProductImage" ("id","productId","url","alt","color","sortOrder")
SELECT 'img_' || md5('h-e:/products/h-e/2.webp'), p."id", '/products/h-e/2.webp', 'H/E', NULL, 1
FROM "Product" p WHERE p."id" = 'prd_' || md5('classiccc-h-e') AND NOT EXISTS (SELECT 1 FROM "ProductImage" i WHERE i."productId" = p."id" AND i."url" = '/products/h-e/2.webp');
INSERT INTO "ProductImage" ("id","productId","url","alt","color","sortOrder")
SELECT 'img_' || md5('h-e:/products/h-e/3.webp'), p."id", '/products/h-e/3.webp', 'H/E', NULL, 2
FROM "Product" p WHERE p."id" = 'prd_' || md5('classiccc-h-e') AND NOT EXISTS (SELECT 1 FROM "ProductImage" i WHERE i."productId" = p."id" AND i."url" = '/products/h-e/3.webp');
INSERT INTO "ProductVariant" ("id","productId","size","color","colorHex","stock")
SELECT 'var_' || md5(p."slug" || ':' || 'Black' || ':' || s.size), p."id", s.size, 'Black', '#151515', 10
FROM "Product" p, (VALUES ('S'), ('M'), ('L'), ('XL'), ('XXL')) AS s(size)
WHERE p."id" = 'prd_' || md5('classiccc-h-e') ON CONFLICT ("productId","size","color") DO NOTHING;
