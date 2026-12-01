import type { MetadataRoute } from "next";
import { prisma } from "@/lib/db";
import { site } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = ["", "/welcome", "/shop", "/lookbook", "/about", "/faq", "/size-guide", "/care", "/contact", "/track", "/policies/privacy", "/policies/cookies", "/policies/terms", "/policies/delivery", "/policies/returns"];
  let products: { slug: string; updatedAt: Date }[] = [];
  let categories: { slug: string }[] = [];
  try {
    [products, categories] = await Promise.all([
      prisma.product.findMany({ where: { active: true }, select: { slug: true, updatedAt: true } }),
      prisma.category.findMany({ select: { slug: true } }),
    ]);
  } catch {
    // Database unavailable at build time — static pages only.
  }
  return [
    ...pages.map((p) => ({ url: `${site.url}${p}` })),
    ...categories.map((c) => ({ url: `${site.url}/shop?category=${c.slug}` })),
    ...products.map((p) => ({ url: `${site.url}/product/${p.slug}`, lastModified: p.updatedAt })),
  ];
}
