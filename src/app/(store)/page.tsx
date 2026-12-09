import Link from "next/link";
import { prisma } from "@/lib/db";
import { Magnetic } from "@/components/store/motion";
import {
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

export default async function HomePage() {
  const imageOf = { images: { orderBy: { sortOrder: "asc" as const }, take: 1 } };
  const [products, total, women, men, footwear, accessories] = await Promise.all([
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
    { ...door("Women", "/shop?gender=WOMEN", women), image: "/brand/women-campaign.webp" },
    door("Men", "/shop?gender=MEN", men),
    door("Footwear", "/shop?group=footwear", footwear),
    door("Accessories", "/shop?group=accessories", accessories),
  ].filter((d) => d.count > 0);
  const lookImages = [
    "/brand/hero-model.webp",
    // Prefer the second photo of each piece (back views, pairs), then the first.
    ...[...new Set([...products.map((p) => p.images[1]?.url), ...products.map((p) => p.images[0]?.url)])]
      .filter((u): u is string => Boolean(u))
      .slice(0, 3),
  ];

  return (
    <>
      <Preloader />
      <ChapterRail />

      {/* ---------- 01 ARRIVAL: the original editorial hero ---------- */}
      <section id="arrival" data-tone="light" className="relative overflow-hidden">
        {/* Desktop */}
        <div className="hidden md:block container-x relative h-[calc(100svh-7.25rem)] min-h-[600px] max-h-[860px]">
          <div className="absolute left-4 md:left-10 xl:left-[4.5rem] top-14 eyebrow leading-[2.2] animate-fade-up">
            <p>Move</p>
            <p>In silence.</p>
            <p>Timeless elegance.</p>
            <span className="block mt-3 w-9 h-[2px] bg-clay" />
          </div>

          <div className="absolute inset-x-0 top-[24%]">
            <HeroWordmark />
          </div>

          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/hero-model.webp"
            alt="Model wearing the CLASSICCC Timeless Elegance shirt"
            fetchPriority="high"
            className="absolute left-1/2 -translate-x-1/2 bottom-0 h-[90%] w-auto max-w-none object-contain animate-fade-up [animation-delay:150ms]"
          />

          <div className="absolute left-4 md:left-10 xl:left-[4.5rem] bottom-16 flex items-center gap-8">
            <Magnetic><Link href="/shop" className="btn btn-dark px-8">Shop now</Link></Magnetic>
            <Link href="/shop?sort=new" className="link-underline">Explore new in</Link>
          </div>
          <div className="absolute right-4 md:right-10 xl:right-[4.5rem] bottom-16 eyebrow leading-[2.2] text-right">
            <p>New</p>
            <p>Collection</p>
            <p>{new Date().getFullYear()}</p>
            <span className="block mt-3 ml-auto w-9 h-[2px] bg-clay" />
          </div>
          <a href="#silence" aria-label="Scroll to the story" className="absolute left-1/2 -translate-x-1/2 bottom-4 z-10 hidden xl:flex flex-col items-center gap-2 mix-blend-difference text-paper">
            <span className="block w-px h-9 bg-current origin-top [animation:scrollcue_1.8s_ease-in-out_infinite]" />
          </a>
        </div>

        {/* Phones */}
        <div className="md:hidden">
          <div className="relative bg-stone h-[64svh] min-h-[440px] overflow-hidden">
            <p className="absolute top-5 inset-x-0 text-center eyebrow">New collection {new Date().getFullYear()}</p>
            <div className="absolute inset-x-0 top-[30%]"><HeroWordmark /></div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/hero-model.webp" alt="Model wearing the CLASSICCC Timeless Elegance shirt" className="absolute inset-x-0 mx-auto bottom-0 h-[86%] w-auto object-contain" />
          </div>
          <div className="container-x py-6 flex items-center justify-between gap-4">
            <p className="eyebrow leading-[2]">Move in silence.<br />Timeless elegance.</p>
            <Link href="/shop" className="btn btn-dark">Shop now</Link>
          </div>
        </div>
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
