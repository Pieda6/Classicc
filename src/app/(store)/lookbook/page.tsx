import Link from "next/link";
import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { formatMoney } from "@/lib/money";
import { PageIntro } from "@/components/store/page-intro";
import { Reveal } from "@/components/store/motion";
import { Marquee } from "@/components/store/marquee";

export const metadata: Metadata = { title: "Lookbook", description: "Timeless Elegance, Vol. 01 — the CLASSICCC lookbook." };
export const dynamic = "force-dynamic";

export default async function LookbookPage() {
  const products = await prisma.product.findMany({
    where: { active: true },
    include: { images: { orderBy: { sortOrder: "asc" }, take: 1 } },
    orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
    take: 12,
  });
  // Group pieces into looks of three.
  const looks = Array.from({ length: Math.floor(products.length / 3) }, (_, i) => products.slice(i * 3, i * 3 + 3)).slice(0, 4);

  return (
    <>
      <PageIntro eyebrow="Lookbook · Vol. 01" title={<>Timeless<br />elegance.</>} intro="Vintage inspiration, modern luxury — pieces that speak without saying too much. Hover any image to see it in colour; every piece can be shopped from its look." />

      <section className="container-x mt-16 grid md:grid-cols-[1.1fr_1fr] gap-8 items-end">
        <Reveal className="relative bg-stone aspect-[4/5] overflow-hidden group" >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/hero-model.webp" alt="The Timeless Elegance shirt, back view" className="absolute left-1/2 -translate-x-1/2 bottom-0 h-[95%] w-auto max-w-none bw-img group-hover:scale-[1.02]" data-cursor="LOOK" />
          <span className="absolute left-5 top-5 eyebrow bg-paper px-3 py-1.5">Look 00</span>
        </Reveal>
        <Reveal delay={120}>
          <p className="font-display text-4xl md:text-5xl font-semibold leading-[0.95]">The shirt that speaks.</p>
          <p className="mt-6 max-w-md text-[0.9rem] leading-[1.9] text-muted tracking-[0.04em]">Boxy, camp-collared and carrying the house statement on its back: “Timeless Elegance” over the CLASSICCC wordmark. The piece the collection is built around.</p>
        </Reveal>
      </section>

      <div className="mt-24 border-y border-ink py-6">
        <Marquee words={["TIMELESS ELEGANCE", "MOVE IN SILENCE", "LOOKBOOK VOL. 01"]} className="font-display font-semibold text-4xl md:text-6xl leading-none" />
      </div>

      {looks.map((look, li) => (
        <section key={li} className="container-x mt-24 grid md:grid-cols-12 gap-6 items-start">
          <div className={`md:col-span-7 grid grid-cols-2 gap-4 ${li % 2 ? "md:order-2" : ""}`}>
            {look.map((p, pi) => (
              <Reveal key={p.id} delay={pi * 100} className={pi === 0 ? "col-span-2" : ""}>
                <Link href={`/product/${p.slug}`} className="group block relative overflow-hidden bg-stone aspect-[4/5]" data-cursor="VIEW">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {p.images[0] && <img src={p.images[0].url} alt={p.name} className="absolute inset-0 size-full object-cover bw-img group-hover:scale-[1.03]" loading="lazy" />}
                </Link>
              </Reveal>
            ))}
          </div>
          <Reveal delay={120} className={`md:col-span-5 md:sticky md:top-36 ${li % 2 ? "md:order-1" : ""}`}>
            <p className="eyebrow text-muted">Look {String(li + 1).padStart(2, "0")}</p>
            <p className="mt-3 font-display text-4xl md:text-5xl font-semibold leading-[0.95]">{["Quiet hours", "After dark", "The weekend", "Arrival"][li]}</p>
            <ul className="mt-8 border-t-2 border-ink">
              {look.map((p) => (
                <li key={p.id} className="border-b border-ink/15">
                  <Link href={`/product/${p.slug}`} className="flex justify-between gap-4 py-4 group">
                    <span className="font-display text-lg font-semibold tracking-[0.04em] uppercase group-hover:underline underline-offset-4">{p.name}</span>
                    <span className="text-sm tabular-nums" data-commerce>{formatMoney(p.price)}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm text-muted" data-commerce>The look · {formatMoney(look.reduce((n, p) => n + p.price, 0))}</p>
          </Reveal>
        </section>
      ))}
    </>
  );
}
