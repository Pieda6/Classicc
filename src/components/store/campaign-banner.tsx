import Link from "next/link";
import { formatMoney } from "@/lib/money";

type Piece = { slug: string; name: string; price: number };

/** Campaign photo and the pieces it shows, at the top of a department page. */
export function CampaignBanner({
  eyebrow,
  title,
  intro,
  image,
  alt,
  pieces,
}: {
  eyebrow: string;
  title: string;
  intro: string;
  image: string;
  alt: string;
  pieces: Piece[];
}) {
  return (
    <section className="mt-6 grid md:grid-cols-[1fr_minmax(0,26rem)] lg:grid-cols-[1fr_minmax(0,30rem)] bg-paper border border-line overflow-hidden">
      <div className="relative aspect-[4/5] md:order-2 bg-stone">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={image} alt={alt} className="absolute inset-0 size-full object-cover" />
      </div>
      <div className="p-6 md:p-10 lg:p-14 flex flex-col justify-center min-w-0">
        <p className="eyebrow text-clay">{eyebrow}</p>
        <h2 className="mt-3 font-display text-4xl md:text-5xl lg:text-6xl font-semibold leading-[0.92]">{title}</h2>
        <p className="mt-5 max-w-md text-[0.92rem] font-light leading-[1.85] tracking-[0.04em] text-ink/80">{intro}</p>
        {pieces.length > 0 && (
          <ul className="mt-8 border-t border-line max-w-md">
            {pieces.map((p) => (
              <li key={p.slug} className="border-b border-line">
                <Link href={`/product/${p.slug}`} className="group flex items-baseline justify-between gap-4 py-3.5">
                  <span className="text-[0.78rem] font-semibold tracking-[0.16em] uppercase group-hover:text-clay transition-colors">{p.name}</span>
                  <span className="text-[0.82rem] tabular-nums text-muted" data-commerce>{formatMoney(p.price)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
