import Link from "next/link";
import { prisma } from "@/lib/db";
import { sortSizes } from "@/lib/constants";
import { getSettings } from "@/lib/settings";
import { HeroBuyPanel, type HeroProduct } from "@/components/store/hero-buy-panel";
import { SocialRail } from "@/components/store/social-icons";
import { Magnetic } from "@/components/store/motion";
import {
  ChapterMark,
  ChapterRail,
  Detail,
  Finale,
  Ghost,
  HeroWordmark,
  LookbookStrip,
  Manifesto,
  Pieces,
  Preloader,
  Wardrobe,
  type Door,
  type Piece,
} from "@/components/home/story";

export const dynamic = "force-dynamic";

const heroInclude = { variants: true, images: { orderBy: { sortOrder: "asc" as const }, take: 1 } };

/** The piece sold from the hero: the one chosen in Admin → Settings, else the newest featured piece in stock. */
async function getHeroProduct(slug: string): Promise<HeroProduct | null> {
  const inStock = { active: true, variants: { some: { stock: { gt: 0 } } } };
  const p =
    (slug ? await prisma.product.findFirst({ where: { slug, active: true }, include: heroInclude }) : null) ??
    (await prisma.product.findFirst({ where: { ...inStock, featured: true }, include: heroInclude, orderBy: { createdAt: "desc" } })) ??
    (await prisma.product.findFirst({ where: inStock, include: heroInclude, orderBy: { createdAt: "desc" } }));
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
  const settings = await getSettings(["heroProductSlug", "heroHeadline", "heroCopy"]);
  const imageOf = { images: { orderBy: { sortOrder: "asc" as const }, take: 1 } };
  const [heroProduct, products, total, women, men, footwear, accessories] = await Promise.all([
    getHeroProduct(settings.heroProductSlug),
    prisma.product.findMany({
      where: { active: true },
      include: { images: { orderBy: { sortOrder: "asc" }, take: 3 }, category: { select: { name: true } } },
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
      take: 10,
    }),
    prisma.product.count({ where: { active: true } }),
    prisma.product.findMany({ where: { active: true, gender: { in: ["WOMEN", "UNISEX"] } }, include: imageOf, take: 1, orderBy: { featured: "desc" } }).then(async (r) => ({ r, n: await prisma.product.count({ where: { active: true, gender: { in: ["WOMEN", "UNISEX"] } } }) })),
    prisma.product.findMany({ where: { active: true, gender: { in: ["MEN", "UNISEX"] } }, include: imageOf, take: 1, orderBy: { createdAt: "asc" } }).then(async (r) => ({ r, n: await prisma.product.count({ where: { active: true, gender: { in: ["MEN", "UNISEX"] } } }) })),
    prisma.product.findMany({ where: { active: true, category: { group: "FOOTWEAR" } }, include: imageOf, take: 1 }).then(async (r) => ({ r, n: await prisma.product.count({ where: { active: true, category: { group: "FOOTWEAR" } } }) })),
    prisma.product.findMany({ where: { active: true, category: { group: "ACCESSORIES" } }, include: imageOf, take: 1 }).then(async (r) => ({ r, n: await prisma.product.count({ where: { active: true, category: { group: "ACCESSORIES" } } }) })),
  ]);

  const pieces: Piece[] = products.map((p) => ({
    slug: p.slug,
    name: p.name,
    price: p.price,
    image: p.images[0]?.url ?? null,
    hover: p.images[2]?.url ?? p.images[1]?.url ?? null,
    category: p.category?.name ?? null,
  }));
  const door = (label: string, href: string, d: { r: { images: { url: string }[] }[]; n: number }): Door => ({ label, href, count: d.n, image: d.r[0]?.images[0]?.url ?? null });
  const doors = [
    door("Women", "/shop?gender=WOMEN", women),
    door("Men", "/shop?gender=MEN", men),
    door("Footwear", "/shop?group=footwear", footwear),
    door("Accessories", "/shop?group=accessories", accessories),
  ];
  const lookImages = ["/brand/hero-model.webp", ...pieces.slice(2, 5).map((p) => p.image).filter((x): x is string => Boolean(x))];

  return (
    <>
      <Preloader />
      <ChapterRail />

      {/* ---------- 01 ARRIVAL ---------- */}
      <section id="arrival" data-tone="light" className="relative overflow-hidden">
        <div className="container-x relative xl:h-[calc(100svh-9rem)] xl:min-h-[680px] xl:max-h-[960px] flex flex-col xl:block">
          {/* wordmark behind the model */}
          <div className="order-1 pt-6 xl:pt-0 xl:absolute xl:inset-x-0 xl:top-[9%]">
            <HeroWordmark />
          </div>

          {/* side captions (template 1) */}
          <div className="hidden xl:block absolute left-[4.5rem] top-8 eyebrow leading-[2.3] animate-fade-up">
            <p>Move</p>
            <p>In silence.</p>
            <p>Timeless elegance.</p>
            <span className="block mt-2 w-9 h-[2px] bg-ink" />
          </div>
          <div className="hidden xl:block absolute right-[4.5rem] top-8 eyebrow leading-[2.3] text-right animate-fade-up">
            <p>New</p>
            <p>Collection</p>
            <p>Vol. 01</p>
            <span className="block mt-2 ml-auto w-9 h-[2px] bg-ink" />
          </div>

          {/* model with the grey band at its feet */}
          <div className="order-2 relative mt-2 xl:mt-0 xl:absolute xl:inset-0 pointer-events-none">
            <div aria-hidden className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[200vw] h-[16%] xl:h-[13%] bg-stone" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/hero-model.webp"
              alt="Model wearing the CLASSICCC Timeless Elegance shirt"
              fetchPriority="high"
              className="relative mx-auto w-full max-w-[25rem] md:max-w-[30rem] h-auto xl:absolute xl:left-1/2 xl:-translate-x-1/2 xl:bottom-0 xl:h-[84%] xl:w-auto xl:max-w-none grayscale contrast-[1.06] drop-shadow-[0_30px_40px_rgba(0,0,0,0.12)] animate-fade-up [animation-duration:1.4s]"
            />
          </div>

          {/* copy + CTA (template 2) */}
          <div className="order-3 pt-8 xl:pt-0 xl:absolute xl:left-[4.5rem] xl:bottom-[18%] xl:w-[21rem] animate-fade-up [animation-delay:200ms]">
            <p className="eyebrow text-muted">Collection Nº 01</p>
            <h1 className="mt-2 font-display text-4xl font-semibold leading-[0.92]">{settings.heroHeadline}</h1>
            <p className="mt-4 text-[0.9rem] font-light leading-[1.9] tracking-[0.1em]">{settings.heroCopy}</p>
            <a href="#silence" className="group mt-7 inline-flex items-center gap-4" data-cursor="BEGIN">
              <Magnetic>
                <span className="size-13 rounded-full bg-ink text-paper grid place-items-center transition-transform group-hover:scale-110">
                  <svg viewBox="0 0 12 12" width="12" height="12" fill="currentColor" aria-hidden className="ml-0.5"><path d="M2 1l9 5-9 5z" /></svg>
                </span>
              </Magnetic>
              <span className="font-display text-[1.35rem] font-semibold tracking-[0.08em] uppercase leading-none">Enter the story</span>
            </a>
          </div>

          {/* quick-buy (template 2) */}
          {heroProduct && (
            <div data-commerce className="order-4 mt-12 mb-10 xl:m-0 xl:absolute xl:right-[6.5rem] xl:bottom-[16%] xl:w-[17.5rem] bg-paper/85 backdrop-blur p-5 border border-ink/10 animate-fade-up [animation-delay:350ms]">
              <HeroBuyPanel product={heroProduct} />
            </div>
          )}

          <div className="hidden xl:flex absolute left-1/2 -translate-x-1/2 bottom-5 flex-col items-center gap-2 z-10">
            <span className="eyebrow text-[0.7rem] tracking-[0.3em]">Scroll</span>
            <span className="block w-px h-9 bg-ink origin-top [animation:scrollcue_1.8s_ease-in-out_infinite]" />
          </div>
          <div className="hidden xl:block absolute left-[4.5rem] bottom-5 z-10"><ChapterMark n="01" title="Arrival" /></div>
        </div>
        <SocialRail className="hidden xl:flex absolute right-5 2xl:right-8 bottom-28" />
      </section>

      <Manifesto />
      <Pieces pieces={pieces} total={total} />
      <Detail />
      <Ghost />
      <Wardrobe doors={doors} />
      <LookbookStrip images={lookImages} />
      <Finale />
      <div className="sr-only"><Link href="/shop">Shop all</Link></div>
    </>
  );
}
