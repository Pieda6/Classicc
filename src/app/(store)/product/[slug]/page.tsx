import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ChevronLeft } from "lucide-react";
import { prisma } from "@/lib/db";
import { cardInclude, toCard } from "@/lib/catalog";
import { sortSizes } from "@/lib/constants";
import { getFreeDeliveryThreshold } from "@/lib/settings";
import { ProductCard } from "@/components/store/product-card";
import { ProductView } from "./product-view";

export const dynamic = "force-dynamic";

async function load(slug: string) {
  return prisma.product.findFirst({
    where: { slug, active: true },
    include: {
      images: { orderBy: { sortOrder: "asc" } },
      variants: true,
      category: true,
    },
  });
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const product = await load((await params).slug);
  if (!product) return { title: "Product not found" };
  return {
    title: product.name,
    description: product.description.slice(0, 160),
    openGraph: { images: product.images[0] ? [product.images[0].url] : [] },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const product = await load((await params).slug);
  if (!product) notFound();

  const [related, freeThreshold] = await Promise.all([
    prisma.product.findMany({
      where: { active: true, id: { not: product.id }, OR: [{ categoryId: product.categoryId }, { gender: product.gender }] },
      include: cardInclude,
      take: 4,
    }),
    getFreeDeliveryThreshold(),
  ]);

  // Colours follow the photo order, so the colour picked by default matches the first photo
  // (the one shown on the product card). Colours without a photo of their own come after.
  const photoOrder = product.images.map((i) => i.color).filter(Boolean);
  const rank = (c: string) => (photoOrder.includes(c) ? photoOrder.indexOf(c) : photoOrder.length);
  product.variants.sort((a, b) => rank(a.color) - rank(b.color));
  const colors = [...new Map(product.variants.map((v) => [v.color, v.colorHex])).entries()].map(([name, hex]) => ({ name, hex }));
  const sizes = sortSizes([...new Set(product.variants.map((v) => v.size))]);

  return (
    <div className="container-x pt-2 md:pt-6">
      <nav className="flex items-center gap-2 text-[0.74rem] font-semibold tracking-[0.16em] uppercase text-muted mb-5 md:mb-8">
        <Link href="/shop" className="inline-flex items-center gap-1 hover:text-ink"><ChevronLeft size={16} /> Shop</Link>
        {product.category && (
          <>
            <span>/</span>
            <Link href={`/shop?category=${product.category.slug}`} className="hover:text-ink">{product.category.name}</Link>
          </>
        )}
      </nav>

      <ProductView
        freeThreshold={freeThreshold}
        product={{
          id: product.id,
          slug: product.slug,
          name: product.name,
          description: product.description,
          details: product.details?.split("\n").filter(Boolean) ?? [],
          price: product.price,
          compareAtPrice: product.compareAtPrice,
          images: product.images.map((i) => ({ url: i.url, alt: i.alt ?? product.name, color: i.color })),
          variants: product.variants.map((v) => ({ id: v.id, size: v.size, color: v.color, stock: v.stock })),
          colors,
          sizes,
        }}
      />

      {related.length > 0 && (
        <section className="mt-24">
          <h2 className="font-display text-3xl md:text-4xl font-semibold leading-none">You may also like</h2>
          <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-x-3 gap-y-10 md:gap-x-6">
            {related.map((p) => (
              <ProductCard key={p.id} product={toCard(p)} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
