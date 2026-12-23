import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const categories = [
  { name: "Outerwear", slug: "outerwear", description: "Coats and jackets built to last for seasons." },
  { name: "Sweatshirts", slug: "sweatshirts", description: "Brushed fleece hoodies and crewnecks." },
  { name: "T-Shirts", slug: "t-shirts", description: "Heavyweight cotton tees with a relaxed cut." },
  { name: "Shirts", slug: "shirts", description: "Crisp oxford and poplin shirts." },
  { name: "Knitwear", slug: "knitwear", description: "Soft knits for layering." },
  { name: "Trousers", slug: "trousers", description: "Tailored and wide-leg trousers." },
  { name: "Dresses", slug: "dresses", description: "Easy, elegant dresses." },
  { name: "Shoes", slug: "shoes", description: "Clean, minimal footwear." },
  { name: "Accessories", slug: "accessories", description: "Caps, bags and finishing touches." },
];

async function main() {
  // No admin accounts are created here: Admin is reached only through the owner's private
  // login (ADMIN_LOGIN_ID / ADMIN_PASSWORD_HASH, see src/lib/owner.ts).

  if ((await prisma.product.count()) > 0) {
    console.log("Catalog already exists — skipping seed.");
    return;
  }

  // The catalogue is the client's own products, added by the SQL migrations. On an empty
  // database only the base clothing categories are created; no sample products.
  for (const [i, c] of categories.entries()) {
    await prisma.category.upsert({ where: { slug: c.slug }, update: {}, create: { ...c, sortOrder: i } });
  }
  console.log("Created base categories.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
