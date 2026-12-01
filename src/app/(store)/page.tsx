import Link from "next/link";
import { ArrowRight, BadgeCheck, Lock, PackageOpen, Truck } from "lucide-react";
import { prisma } from "@/lib/db";
import { getFeatured, getNewest } from "@/lib/catalog";
import { sortSizes } from "@/lib/constants";
import { ProductCard } from "@/components/store/product-card";
import { Marquee } from "@/components/store/marquee";
import { HeroBuyPanel, type HeroProduct } from "@/components/store/hero-buy-panel";
import { SocialRail } from "@/components/store/social-icons";

export const dynamic = "force-dynamic";

const groups = [
  { title: "Women", copy: "Effortless style for every you.", href: "/shop?gender=WOMEN", image: "/brand/category-women.svg" },
  { title: "Men", copy: "Elevated everyday essentials.", href: "/shop?gender=MEN", image: "/brand/category-men.svg" },
  { title: "Accessories", copy: "The finishing touches.", href: "/shop?category=accessories", image: "/brand/category-accessories.svg" },
];

/** The featured piece sold from the hero panel: newest featured product with stock, else any in-stock product. */
async function getHeroProduct(): Promise<HeroProduct | null> {
  const include = { variants: true, images: { orderBy: { sortOrder: "asc" as const }, take: 1 } };
  const inStock = { active: true, variants: { some: { stock: { gt: 0 } } } };
  const p =
    (await prisma.product.findFirst({ where: { ...inStock, featured: true }, include, orderBy: { createdAt: "desc" } })) ??
    (await prisma.product.findFirst({ where: inStock, include, orderBy: { createdAt: "desc" } }));
  if (!p) return null;
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    price: p.price,
    image: p.images[0]?.url ?? null,
    code: p.id.slice(-6).toUpperCase(),
    colors: [...new Map(p.variants.map((v) => [v.color, v.colorHex])).entries()].map(([name, hex]) => ({ name, hex })),
    sizes: sortSizes([...new Set(p.variants.map((v) => v.size))]),
    variants: p.variants.map((v) => ({ id: v.id, size: v.size, color: v.color, stock: v.stock })),
  };
}

export default async function HomePage() {
  const [featured, newest, categories, heroProduct] = await Promise.all([
    getFeatured(8),
    getNewest(4),
    prisma.category.findMany({ orderBy: { sortOrder: "asc" }, take: 6 }),
    getHeroProduct(),
  ]);

  return (
    <>
      {/* ---------- HERO: editorial — wordmark, model, quick-buy ---------- */}
      <section className="relative overflow-hidden">
        <div
          className={[
            "container-x relative grid gap-x-10",
            "md:grid-cols-2 md:items-start",
            "xl:grid-cols-[37%_minmax(0,1fr)_minmax(250px,20%)] xl:grid-rows-[1fr_1fr] xl:gap-x-6",
            "xl:h-[calc(100svh-9rem)] xl:min-h-[660px] xl:max-h-[940px]",
          ].join(" ")}
        >
          {/* Wordmark */}
          <div className="pt-6 md:pt-14 xl:pt-0 xl:self-end xl:pb-10 animate-fade-up">
            <div className="relative inline-block font-sans font-medium lowercase leading-[0.8] tracking-[-0.06em] text-[clamp(3.6rem,17vw,6rem)] md:text-[clamp(4rem,8.4vw,6.4rem)] xl:text-[min(6.25vw,7.8rem)]">
              <p className="absolute right-[0.62em] -top-[0.08em] -translate-y-full font-display font-semibold uppercase tracking-[0.06em] leading-none text-[max(0.27em,1.25rem)] whitespace-nowrap">
                New collection
              </p>
              <h1 className="pt-[0.36em] [-webkit-text-stroke:0.028em_currentColor]">
                classiccc<span className="tracking-normal">.</span>
              </h1>
            </div>
          </div>

          {/* Model */}
          <div className="relative row-start-2 md:row-start-1 md:col-start-2 md:row-span-3 xl:row-span-2 xl:h-full mt-8 md:mt-10 xl:mt-0">
            <div aria-hidden className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[200vw] h-[13%] bg-stone -z-10" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/hero-model.webp"
              alt="Model wearing the CLASSICCC Timeless Elegance shirt"
              fetchPriority="high"
              className="relative mx-auto w-full max-w-[26rem] md:max-w-none h-auto object-contain object-bottom xl:absolute xl:left-1/2 xl:-translate-x-1/2 xl:bottom-0 xl:h-[94%] xl:w-auto xl:max-w-[calc(100%+3rem)] animate-fade-up [animation-delay:120ms]"
            />
          </div>

          {/* Copy */}
          <div className="pt-8 md:pt-10 xl:pt-4 xl:self-start xl:pl-[0.45rem] animate-fade-up [animation-delay:80ms]">
            <p className="max-w-[32rem] text-[0.92rem] md:text-[0.98rem] font-light leading-[1.95] tracking-[0.13em]">
              The <strong className="font-medium">Timeless Elegance</strong> collection by <strong className="font-medium">CLASSICCC</strong> blends
              vintage inspiration with modern luxury — boxy cuts, clean lines and a back print that speaks without saying too much.
            </p>
            <p className="mt-6 text-[0.92rem] md:text-[0.98rem] font-light tracking-[0.13em]">Show us your #MoveInSilence</p>
            <Link href="/shop?sort=new" className="group mt-9 inline-flex items-center gap-4">
              <span className="size-12 rounded-full bg-ink text-paper grid place-items-center transition-transform group-hover:scale-105">
                <svg viewBox="0 0 12 12" width="12" height="12" fill="currentColor" aria-hidden className="ml-0.5">
                  <path d="M2 1l9 5-9 5z" />
                </svg>
              </span>
              <span className="font-display text-[1.7rem] font-semibold tracking-[0.08em] uppercase leading-none">Shop the collection</span>
            </Link>
          </div>

          {/* Quick-buy */}
          {heroProduct && (
            <div className="mt-12 md:mt-10 xl:mt-0 md:col-start-1 xl:col-start-3 xl:row-start-1 xl:row-span-2 xl:self-center pb-10 xl:pb-0 animate-fade-up [animation-delay:200ms]">
              <HeroBuyPanel product={heroProduct} />
            </div>
          )}
        </div>

        <SocialRail className="hidden xl:flex absolute right-5 2xl:right-8 top-6" />
      </section>

      {/* ---------- DEPARTMENTS ---------- */}
      <section className="container-x mt-16 md:mt-20">
        <div className="grid gap-px bg-ink/15 border border-ink/15 md:grid-cols-3">
          {groups.map((g) => (
            <Link key={g.title} href={g.href} className="group flex items-center gap-6 bg-bg p-5 md:p-6 hover:bg-paper transition-colors">
              <div className="w-24 md:w-28 aspect-[3/4] shrink-0 overflow-hidden bg-stone">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={g.image} alt="" className="size-full object-cover transition-transform duration-500 group-hover:scale-105" />
              </div>
              <div>
                <h2 className="font-display text-[2rem] font-semibold tracking-[0.06em] leading-none">{g.title}</h2>
                <p className="mt-3 text-[0.82rem] text-muted tracking-[0.06em] max-w-[13rem]">{g.copy}</p>
                <span className="mt-4 inline-flex items-center gap-2 link-underline !text-[0.9rem] !border-b-2">
                  Shop {g.title} <ArrowRight size={14} strokeWidth={2.4} className="transition-transform group-hover:translate-x-1" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ---------- MARQUEE ---------- */}
      <section className="mt-14 md:mt-20 border-y border-ink py-5 md:py-7">
        <Marquee
          words={["TIMELESS ELEGANCE", "MOVE IN SILENCE", "LEAVE A LASTING IMPRESSION"]}
          className="font-display font-semibold text-5xl md:text-[6.5rem] leading-none tracking-[0.02em]"
        />
      </section>

      {/* ---------- TRENDING ---------- */}
      <section className="container-x mt-14 md:mt-20">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow text-muted">Curated for you</p>
            <h2 className="mt-1 font-display text-5xl md:text-6xl font-semibold leading-none">Trending now</h2>
          </div>
          <Link href="/shop" className="link-underline hidden sm:inline-block">View all</Link>
        </div>
        <div className="mt-6 flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 md:mx-0 md:px-0">
          <Link href="/shop?featured=1" className="chip" data-active="true">Trending</Link>
          {categories.map((c) => (
            <Link key={c.id} href={`/shop?category=${c.slug}`} className="chip">{c.name}</Link>
          ))}
        </div>
        <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-x-3 gap-y-10 md:gap-x-6">
          {featured.map((p, i) => (
            <ProductCard key={p.slug} product={p} priority={i < 4} />
          ))}
        </div>
      </section>

      {/* ---------- NEW SEASON ---------- */}
      <section className="mt-20 md:mt-28 bg-stone">
        <div className="container-x grid md:grid-cols-2 items-center">
          <div className="py-14 md:py-20 order-2 md:order-1">
            <p className="eyebrow">New season</p>
            <h2 className="mt-5 font-sans text-7xl md:text-[8.5rem] font-medium lowercase leading-[0.82] tracking-[-0.06em]">new<br />vibes.</h2>
            <p className="mt-7 max-w-sm font-light leading-[1.9] tracking-[0.12em]">Discover everything new and now — shirts, knits and outerwear in our quietest palette yet.</p>
            <Link href="/shop?sort=new" className="btn btn-dark mt-9 px-8">Explore collection</Link>
          </div>
          <div className="order-1 md:order-2 relative h-[360px] md:h-[560px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/new-season.svg" alt="New season shirt" className="absolute inset-0 size-full object-cover" />
          </div>
        </div>
      </section>

      {/* ---------- FEATURES ---------- */}
      <section className="border-b border-ink/15">
        <div className="container-x py-10 grid grid-cols-2 md:grid-cols-4 gap-8">
          {[
            { icon: Truck, title: "Fast delivery", copy: "Quick & safe nationwide" },
            { icon: PackageOpen, title: "Easy returns", copy: "Within 7 days" },
            { icon: BadgeCheck, title: "Quality assured", copy: "Fabrics that last" },
            { icon: Lock, title: "Secure payment", copy: "Protected by Paystack" },
          ].map(({ icon: Icon, title, copy }) => (
            <div key={title} className="flex items-start gap-4">
              <Icon size={30} strokeWidth={1.6} className="shrink-0" />
              <div>
                <p className="font-display text-[1.15rem] font-semibold uppercase tracking-[0.1em] leading-tight">{title}</p>
                <p className="text-[0.8rem] text-muted mt-1 tracking-[0.04em]">{copy}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- BEST OF ---------- */}
      <section className="container-x mt-16 md:mt-20">
        <div className="flex items-end justify-between">
          <h2 className="font-display text-5xl md:text-6xl font-semibold leading-none">Best of CLASSICCC</h2>
          <Link href="/shop?sort=new" className="link-underline">View all</Link>
        </div>
        <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-x-3 gap-y-10 md:gap-x-6">
          {newest.map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>
      </section>

      {/* ---------- BRAND STORY ---------- */}
      <section className="container-x mt-20">
        <div className="grid md:grid-cols-[1.1fr_1fr] overflow-hidden border border-ink/15 bg-paper">
          <div className="p-8 md:p-14 flex flex-col justify-center">
            <p className="eyebrow text-muted">The story of CLASSICCC</p>
            <h2 className="mt-4 font-display text-5xl md:text-7xl font-semibold leading-[0.9]">Timeless Elegance.</h2>
            <p className="mt-6 text-muted font-light leading-[1.9] tracking-[0.08em] max-w-md">
              Born from a vision beyond trends, CLASSICCC blends vintage inspiration with modern luxury, creating pieces that
              speak without saying too much.
            </p>
            <p className="mt-5 eyebrow">Move in silence. Leave a lasting impression.</p>
            <Link href="/about" className="btn btn-dark mt-8 self-start">Read our story</Link>
          </div>
          <div className="relative min-h-[320px] bg-stone">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/about-1.svg" alt="" className="absolute inset-0 size-full object-cover" />
          </div>
        </div>
      </section>
    </>
  );
}
