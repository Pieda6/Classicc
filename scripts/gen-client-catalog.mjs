// Generates prisma/migrations/0005_client_catalog/migration.sql from the client's
// product list (client-assets/CATALOG.md). Run once: node scripts/gen-client-catalog.mjs
import { mkdirSync, writeFileSync } from "node:fs";

const SIZES = ["S", "M", "L", "XL", "XXL"];
const STOCK = 10; // placeholder until the client confirms stock per size
const COLOURS = {
  Black: "#151515",
  White: "#F4F2EC",
  Blue: "#4A8FD6",
  Plum: "#7A2E5A",
};

// Listed newest-first so the shop mixes men's and women's pieces.
const products = [
  ["nava", "NAVA", "MEN", 27000, "Black", ["1", "2", "../nava-girlie/2"],
    "A short-sleeve zip-front shirt in black, with the CLASSICCC GHOST mark on the chest and the Timeless Elegance print across the back."],
  ["nava-girlie", "NAVA Girlie", "WOMEN", 24000, "Black", ["1", "2"],
    "A cropped short-sleeve zip-front shirt in black, with the GHOST mark on the chest and a portrait artwork across the front. Made to match NAVA."],
  ["aris", "ARIS", "MEN", 27000, "White", ["1", "2"],
    "A short-sleeve camp-collar shirt in clean white, finished with the CLASSICCC GHOST mark on the chest."],
  ["aris-girlie", "ARIS Girlie", "WOMEN", 24000, "White", ["1", "2"],
    "A cropped short-sleeve camp-collar shirt in white, with the GHOST mark on the chest and an ink-style artwork across the front."],
  ["maeva", "MAEVA", "MEN", 27000, "Blue", ["1", "2"],
    "A short-sleeve camp-collar shirt in blue, with the GHOST mark on the chest and the Timeless Elegance print across the back."],
  ["maeva-girlie", "MAEVA Girlie", "WOMEN", 24000, "Blue", ["2", "1"],
    "A short-sleeve camp-collar shirt in blue, with the GHOST mark on the chest and ELEGANTIA AETERNA arched across the back."],
  ["avalon", "AVALON", "MEN", 27000, "Plum", ["1"],
    "A short-sleeve zip-front shirt in plum, with the CLASSICCC GHOST mark on the chest."],
  ["avalon-girlie", "AVALON Girlie", "WOMEN", 24000, "Plum", ["1", "2"],
    "A cropped short-sleeve zip-front shirt in plum, with the GHOST mark on the chest. Made to match AVALON."],
];

const SAMPLE_SLUGS = [
  "classic-fleece-pullover-hoodie", "heavyweight-boxy-tee", "essential-crewneck-sweatshirt", "oxford-button-down-shirt",
  "suede-trucker-jacket", "pleated-wide-leg-trousers", "knit-fairway-cardigan", "signature-trench-coat",
  "satin-slip-midi-dress", "relaxed-poplin-shirt", "cropped-crewneck", "wrap-trench-coat", "tailored-wide-leg-trousers",
  "six-panel-cap", "canvas-tote-bag", "leather-court-sneaker",
];

const q = (s) => `'${String(s).replace(/'/g, "''")}'`;
const pid = (slug) => `'prd_' || md5(${q("classiccc-" + slug)})`;
const lines = [
  "-- The client's real catalogue (see client-assets/CATALOG.md).",
  "-- 1) Hide the sample products the store launched with (kept, not deleted, so any",
  "--    test orders stay intact; remove them from Admin → Products if you like).",
  `UPDATE "Product" SET "active" = false, "featured" = false WHERE "slug" IN (${SAMPLE_SLUGS.map(q).join(", ")});`,
  "",
  "-- 2) Add the client's products. Skipped if a product with the same slug exists, so",
  "--    edits made in the admin are never overwritten.",
];

products.forEach(([slug, name, gender, naira, colour, imgs, description], i) => {
  const id = pid(slug);
  const who = gender === "MEN" ? "Men" : "Women";
  lines.push(
    "",
    `-- ${name}`,
    `INSERT INTO "Product" ("id","name","slug","description","details","price","gender","featured","active","categoryId","createdAt","updatedAt")`,
    `SELECT ${id}, ${q(name)}, ${q(slug)}, ${q(description)}, NULL, ${naira * 100}, ${q(gender)}, true, true,`,
    `  (SELECT "id" FROM "Category" WHERE "slug" = 'shirts'), NOW() - interval '${i} minutes', NOW()`,
    `WHERE NOT EXISTS (SELECT 1 FROM "Product" WHERE "slug" = ${q(slug)});`,
  );
  imgs.forEach((img, n) => {
    const url = img.startsWith("../") ? `/products/${img.slice(3)}.webp` : `/products/${slug}/${img}.webp`;
    lines.push(
      `INSERT INTO "ProductImage" ("id","productId","url","alt","sortOrder")`,
      `SELECT 'img_' || md5(${q(slug + ":" + url)}), p."id", ${q(url)}, ${q(`${name}, ${colour.toLowerCase()} — ${who}`)}, ${n}`,
      `FROM "Product" p WHERE p."id" = ${id} AND NOT EXISTS (SELECT 1 FROM "ProductImage" i WHERE i."productId" = p."id" AND i."url" = ${q(url)});`,
    );
  });
  lines.push(
    `INSERT INTO "ProductVariant" ("id","productId","size","color","colorHex","stock")`,
    `SELECT 'var_' || md5(p."slug" || ':' || s.size), p."id", s.size, ${q(colour)}, ${q(COLOURS[colour])}, ${STOCK}`,
    `FROM "Product" p, (VALUES ${SIZES.map((s) => `(${q(s)})`).join(", ")}) AS s(size)`,
    `WHERE p."id" = ${id} ON CONFLICT ("productId","size","color") DO NOTHING;`,
  );
});

mkdirSync("prisma/migrations/0005_client_catalog", { recursive: true });
writeFileSync("prisma/migrations/0005_client_catalog/migration.sql", lines.join("\n") + "\n");
console.log("wrote prisma/migrations/0005_client_catalog/migration.sql");
