// Generates prisma/migrations/0006_client_catalog_2/migration.sql: the client's second batch
// (see client-assets/CATALOG.md, photos prepared by scripts/process-batch2.py).
// Run once: node scripts/gen-client-catalog-2.mjs
import { mkdirSync, writeFileSync } from "node:fs";

const SIZES = ["S", "M", "L", "XL", "XXL"];
const STOCK = 10; // placeholder until the client confirms stock per size

// [slug, name, gender, naira, category slug, colours [[label, hex]], images [[n, colour|null]], description]
// Listed newest-first.
const products = [
  ["classiccc-flowy", "CLASSICCC FLOWY", "UNISEX", 35000, "t-shirts", [["Brown", "#4A2E25"]],
    [[1, null], [2, null], [3, null], [4, null], [5, null]],
    "A long-sleeve tee in brown, with Beyond The Ordinary across the chest and the CLASSICCC patch on the sleeve."],
  ["essence-set", "The ESSENCE SET (Tee & Joggers)", "MEN", 58000, "co-ord-sets", [["White & Navy", "#1F2A44"]],
    [[1, null], [2, null], [3, null], [4, null]],
    "The Essence Tee and joggers, made to be worn together: a white ringer tee with navy trim and the arched CLASSICCC DAL. 26 print, with navy joggers carrying the CCC logo."],
  ["essence-tee", "Essence Tee", "UNISEX", 26000, "t-shirts", [["White", "#F4F2EC"], ["Cream", "#EDE0BF"]],
    [[1, "White"], [2, "Cream"], [3, "Cream"]],
    "A ringer tee with the arched CLASSICCC DAL. 26 print on the chest. In white with navy trim, or cream with brown trim."],
  ["essence-longsleeves", "Essence Longsleeves", "UNISEX", 40000, "shirts", [["Brown pinstripe", "#4A3236"]],
    [[1, null], [2, null], [3, null]],
    "A pinstripe long-sleeve shirt with Classiccc in script on the chest, and Classiccc, Timeless elegance and Essence across the back."],
  ["h-e", "H/E", "UNISEX", 33000, "t-shirts", [["Black", "#151515"]],
    [[1, null], [2, null], [3, null]],
    "A black tee with CLASSICCC in red across the chest. On the back: Hope Over Elegance, a chess king and a short passage in red."],
];

const q = (s) => `'${String(s).replace(/'/g, "''")}'`;
const pid = (slug) => `'prd_' || md5(${q("classiccc-" + slug)})`;
const lines = [
  "-- The client's second batch (see client-assets/CATALOG.md). Each product is skipped if one",
  "-- with the same slug exists, so edits made in the admin are never overwritten.",
];

products.forEach(([slug, name, gender, naira, category, colours, imgs, description], i) => {
  const id = pid(slug);
  lines.push(
    "",
    `-- ${name}`,
    `INSERT INTO "Product" ("id","name","slug","description","details","price","gender","featured","active","categoryId","createdAt","updatedAt")`,
    `SELECT ${id}, ${q(name)}, ${q(slug)}, ${q(description)}, NULL, ${naira * 100}, ${q(gender)}, true, true,`,
    `  (SELECT "id" FROM "Category" WHERE "slug" = ${q(category)}), NOW() - interval '${i} minutes', NOW()`,
    `WHERE NOT EXISTS (SELECT 1 FROM "Product" WHERE "slug" = ${q(slug)});`,
  );
  imgs.forEach(([n, colour], order) => {
    const url = `/products/${slug}/${n}.webp`;
    lines.push(
      `INSERT INTO "ProductImage" ("id","productId","url","alt","color","sortOrder")`,
      `SELECT 'img_' || md5(${q(slug + ":" + url)}), p."id", ${q(url)}, ${q(colour ? `${name}, ${colour.toLowerCase()}` : name)}, ${colour ? q(colour) : "NULL"}, ${order}`,
      `FROM "Product" p WHERE p."id" = ${id} AND NOT EXISTS (SELECT 1 FROM "ProductImage" i WHERE i."productId" = p."id" AND i."url" = ${q(url)});`,
    );
  });
  colours.forEach(([label, hex]) => {
    lines.push(
      `INSERT INTO "ProductVariant" ("id","productId","size","color","colorHex","stock")`,
      `SELECT 'var_' || md5(p."slug" || ':' || ${q(label)} || ':' || s.size), p."id", s.size, ${q(label)}, ${q(hex)}, ${STOCK}`,
      `FROM "Product" p, (VALUES ${SIZES.map((s) => `(${q(s)})`).join(", ")}) AS s(size)`,
      `WHERE p."id" = ${id} ON CONFLICT ("productId","size","color") DO NOTHING;`,
    );
  });
});

mkdirSync("prisma/migrations/0006_client_catalog_2", { recursive: true });
writeFileSync("prisma/migrations/0006_client_catalog_2/migration.sql", lines.join("\n") + "\n");
console.log("wrote prisma/migrations/0006_client_catalog_2/migration.sql");
