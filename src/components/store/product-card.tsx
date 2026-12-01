import Link from "next/link";
import { formatMoney } from "@/lib/money";
import { HeartButton } from "./heart-button";

export type CardProduct = {
  slug: string;
  name: string;
  price: number;
  compareAtPrice: number | null;
  images: string[];
  inStock: boolean;
  colors?: string[];
};

export function ProductCard({ product, priority }: { product: CardProduct; priority?: boolean }) {
  const [first, second] = product.images;
  const onSale = product.compareAtPrice && product.compareAtPrice > product.price;
  return (
    <Link href={`/product/${product.slug}`} className="group block" data-cursor="VIEW">
      <div className="relative aspect-[4/5] overflow-hidden bg-stone">
        {first && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={first}
            alt={product.name}
            loading={priority ? "eager" : "lazy"}
            className="absolute inset-0 size-full object-cover transition-all duration-700 group-hover:scale-[1.03]"
          />
        )}
        {second && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={second}
            alt=""
            aria-hidden
            loading="lazy"
            className="absolute inset-0 size-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          />
        )}
        <span data-commerce className="absolute top-0 right-0">
          <HeartButton item={{ slug: product.slug, name: product.name, price: product.price, image: first ?? null }} />
        </span>
        <div className="absolute top-0 left-0 flex">
          {!product.inStock && <span className="bg-ink text-paper font-display text-[0.8rem] font-semibold tracking-[0.12em] uppercase px-2.5 py-1.5">Sold out</span>}
          {product.inStock && onSale && (
            <span className="bg-clay text-paper font-display text-[0.8rem] font-semibold tracking-[0.12em] uppercase px-2.5 py-1.5">Sale</span>
          )}
        </div>
      </div>
      <div className="mt-3 flex items-start justify-between gap-3">
        <p className="font-display text-[1.15rem] font-semibold tracking-[0.06em] uppercase leading-tight line-clamp-2">{product.name}</p>
        <div className="text-right shrink-0" data-commerce>
          <p className="text-[0.85rem] font-medium tabular-nums">{formatMoney(product.price)}</p>
          {onSale && <p className="text-xs text-muted line-through tabular-nums">{formatMoney(product.compareAtPrice!)}</p>}
        </div>
      </div>
    </Link>
  );
}
