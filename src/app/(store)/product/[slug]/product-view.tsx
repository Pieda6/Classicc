"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Check, ChevronDown, MessageCircle, Minus, Plus } from "lucide-react";
import { useCart } from "@/components/store/cart-context";
import { HeartButton } from "@/components/store/heart-button";
import { ColorSwatches, SizeBoxes } from "@/components/store/variant-pickers";
import { formatMoney } from "@/lib/money";
import { whatsappLink } from "@/lib/site";
import { LOW_STOCK } from "@/lib/constants";
import { cn } from "@/lib/utils";

type Props = {
  freeThreshold: number;
  product: {
    id: string;
    slug: string;
    name: string;
    description: string;
    details: string[];
    price: number;
    compareAtPrice: number | null;
    images: { url: string; alt: string; color: string | null }[];
    variants: { id: string; size: string; color: string; stock: number }[];
    colors: { name: string; hex: string }[];
    sizes: string[];
  };
};

export function ProductView({ product, freeThreshold }: Props) {
  const { add, setDrawerOpen } = useCart();
  const firstAvailable = product.variants.find((v) => v.stock > 0);
  const [color, setColor] = useState(firstAvailable?.color ?? product.colors[0]?.name ?? "");
  const [size, setSize] = useState<string | null>(product.sizes.length === 1 ? product.sizes[0] : null);
  const [qty, setQty] = useState(1);
  const [imageIndex, setImageIndex] = useState(0);
  const [added, setAdded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const images = useMemo(() => {
    const forColor = product.images.filter((i) => !i.color || i.color === color);
    return forColor.length ? forColor : product.images;
  }, [product.images, color]);
  const image = images[Math.min(imageIndex, images.length - 1)];

  const variant = product.variants.find((v) => v.color === color && v.size === size);
  const stockFor = (s: string) => product.variants.find((v) => v.color === color && v.size === s)?.stock ?? 0;
  const totalStock = product.variants.reduce((n, v) => n + v.stock, 0);

  const availability = (() => {
    if (totalStock === 0) return { text: "Sold out", tone: "text-danger" };
    if (!variant) return { text: "In stock — choose your size", tone: "text-ink" };
    if (variant.stock === 0) return { text: "This size is sold out in this colour", tone: "text-danger" };
    if (variant.stock <= LOW_STOCK) return { text: `Only ${variant.stock} left`, tone: "text-clay-dark" };
    return { text: "In stock, ready to ship", tone: "text-ink" };
  })();

  function addToCart() {
    setError(null);
    if (!size) return setError("Please select a size.");
    if (!variant || variant.stock === 0) return setError("This option is out of stock.");
    add(
      {
        variantId: variant.id,
        productId: product.id,
        slug: product.slug,
        name: product.name,
        image: images[0]?.url ?? null,
        size: variant.size,
        color: variant.color,
        unitPrice: product.price,
        maxStock: variant.stock,
      },
      qty,
    );
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
    setDrawerOpen(true);
  }

  return (
    <div className="grid lg:grid-cols-[1.2fr_1fr] xl:grid-cols-[1.25fr_1fr] gap-6 lg:gap-14 items-start">
      {/* Gallery — large frame with a square thumbnail rail */}
      <div className="grid grid-cols-[auto_1fr] gap-3 lg:sticky lg:top-32">
        <div className="flex flex-col gap-2 w-14 md:w-20">
          {images.map((img, i) => (
            <button
              key={img.url}
              onClick={() => setImageIndex(i)}
              aria-label={`Show image ${i + 1}`}
              aria-current={i === imageIndex}
              className={cn(
                "aspect-[4/5] overflow-hidden bg-stone border-b-[4px] transition-colors",
                i === imageIndex ? "border-ink" : "border-transparent opacity-70 hover:opacity-100",
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img.url} alt="" className="size-full object-cover" />
            </button>
          ))}
        </div>
        <div className="relative aspect-[4/5] overflow-hidden bg-stone">
          {image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={image.url} src={image.url} alt={image.alt} className="size-full object-cover animate-fade-up [animation-duration:400ms]" />
          )}
        </div>
      </div>

      {/* Details */}
      <div className="lg:pt-2">
        <h1 className="font-display text-5xl md:text-6xl font-semibold leading-[0.92] tracking-[0.02em]">{product.name}</h1>
        <div className="mt-4 flex items-baseline gap-3" data-commerce>
          <p className="font-display text-3xl font-medium tracking-[0.04em]">{formatMoney(product.price)}</p>
          {product.compareAtPrice && product.compareAtPrice > product.price && (
            <p className="text-sm text-muted line-through">{formatMoney(product.compareAtPrice)}</p>
          )}
        </div>

        <p className="mt-6 max-w-[34rem] text-[0.9rem] font-light leading-[1.95] tracking-[0.1em]">{product.description}</p>

        {product.colors.length > 0 && (
          <div className="mt-9">
            <p className="eyebrow mb-3">Choose your color</p>
            <ColorSwatches
              colors={product.colors}
              value={color}
              onChange={(c) => {
                setColor(c);
                setImageIndex(0);
                setError(null);
              }}
            />
          </div>
        )}

        <dl className="mt-6 py-5 border-y border-ink/25 space-y-2.5 font-display text-[1.1rem] font-semibold tracking-[0.1em] uppercase leading-tight max-w-md">
          <dt className="sr-only">Style number</dt>
          <dd>#{product.id.slice(-6).toUpperCase()}</dd>
          <dt className="sr-only">Availability</dt>
          <dd className={availability.tone}>{availability.text}</dd>
        </dl>

        <div className="mt-7">
          <div className="flex items-baseline justify-between max-w-xl mb-3">
            <p className="eyebrow">Choose your size</p>
            <Link href="/size-guide" className="text-[0.78rem] underline underline-offset-4 text-muted hover:text-ink">Size guide</Link>
          </div>
          <SizeBoxes
            sizes={product.sizes}
            value={size}
            isOut={(s) => stockFor(s) === 0}
            onChange={(s) => {
              setSize(s);
              setQty(1);
              setError(null);
            }}
          />
        </div>

        <div className="mt-7 flex flex-wrap gap-2.5 max-w-xl" data-commerce>
          <div className="flex items-center border border-ink h-14 bg-paper">
            <button aria-label="Decrease quantity" onClick={() => setQty((q) => Math.max(1, q - 1))} className="size-12 grid place-items-center hover:bg-bg"><Minus size={16} /></button>
            <span className="w-8 text-center tabular-nums font-display text-xl" aria-live="polite">{qty}</span>
            <button
              aria-label="Increase quantity"
              onClick={() => setQty((q) => Math.min(variant?.stock ?? 10, q + 1))}
              className="size-12 grid place-items-center hover:bg-bg"
            >
              <Plus size={16} />
            </button>
          </div>
          <button onClick={addToCart} disabled={totalStock === 0} className="btn btn-dark flex-1 h-14 min-w-[14rem]">
            {totalStock === 0 ? "Sold out" : added ? "Added ✓" : "Add to your shopping bag"}
          </button>
          <HeartButton
            className="!size-14 !bg-ink !text-paper hover:!bg-[#2b2c2f]"
            item={{ slug: product.slug, name: product.name, price: product.price, image: images[0]?.url ?? null }}
          />
        </div>
        {error && <p className="mt-3 text-sm text-danger" role="alert">{error}</p>}

        {product.details.length > 0 && (
          <ul className="mt-9 space-y-2 text-[0.85rem] tracking-[0.06em]">
            {product.details.map((d) => (
              <li key={d} className="flex gap-2.5"><Check size={16} strokeWidth={2.4} className="mt-0.5 shrink-0" /> {d}</li>
            ))}
          </ul>
        )}

        <div className="mt-9 border-t border-ink/25 divide-y divide-ink/25 border-b max-w-xl">
          <Accordion title="Delivery">
            Delivered nationwide in 1–5 business days depending on your location. Delivery fees are calculated at checkout
            {freeThreshold > 0 ? ` — free on orders above ${formatMoney(freeThreshold)}.` : "."}
          </Accordion>
          <Accordion title="Returns & refunds">
            Unworn items with tags attached can be returned within 7 days of delivery. See our returns policy for details.
          </Accordion>
          <a href={whatsappLink(`Hi CLASSICCC, I have a question about the ${product.name}`)} target="_blank" rel="noreferrer" className="flex items-center gap-3 py-5 font-display text-[1.1rem] font-semibold tracking-[0.1em] uppercase hover:opacity-60">
            <MessageCircle size={20} strokeWidth={2} /> Questions? Chat with us on WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}

function Accordion({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <details className="group py-5">
      <summary className="flex items-center justify-between cursor-pointer list-none font-display text-[1.1rem] font-semibold tracking-[0.1em] uppercase">
        {title}
        <ChevronDown size={18} className="transition-transform group-open:rotate-180" />
      </summary>
      <p className="mt-3 text-[0.85rem] text-muted leading-[1.85] tracking-[0.04em]">{children}</p>
    </details>
  );
}
