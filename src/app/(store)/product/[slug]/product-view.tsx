"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, ChevronLeft, ChevronRight, MessageCircle, Minus, Plus } from "lucide-react";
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
  const slider = useRef<HTMLDivElement>(null);
  const goTo = (i: number) => {
    const el = slider.current;
    const next = Math.max(0, Math.min(images.length - 1, i));
    setImageIndex(next);
    el?.scrollTo({ left: next * el.clientWidth, behavior: "smooth" });
  };
  // A new colour can mean a different set of photos: start again from the first.
  useEffect(() => {
    slider.current?.scrollTo({ left: 0 });
  }, [images]);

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
              onClick={() => goTo(i)}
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
        <div className="relative aspect-[4/5] overflow-hidden bg-stone group/gallery">
          {/* Swipe on phones, arrows on desktop; thumbnails jump to a slide. */}
          <div
            ref={slider}
            onScroll={(e) => {
              const el = e.currentTarget;
              const i = Math.round(el.scrollLeft / el.clientWidth);
              if (i !== imageIndex) setImageIndex(i);
            }}
            className="flex size-full overflow-x-auto snap-x snap-mandatory overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {images.map((img, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={img.url}
                src={img.url}
                alt={img.alt}
                loading={i === 0 ? "eager" : "lazy"}
                draggable={false}
                className="size-full shrink-0 snap-center object-cover"
              />
            ))}
          </div>
          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => goTo(imageIndex - 1)}
                disabled={imageIndex === 0}
                aria-label="Previous image"
                className="absolute left-3 top-1/2 -translate-y-1/2 size-10 grid place-items-center bg-paper/85 text-ink transition-opacity disabled:opacity-0 md:opacity-0 md:group-hover/gallery:opacity-100 md:disabled:group-hover/gallery:opacity-0"
              >
                <ChevronLeft className="size-5" />
              </button>
              <button
                type="button"
                onClick={() => goTo(imageIndex + 1)}
                disabled={imageIndex === images.length - 1}
                aria-label="Next image"
                className="absolute right-3 top-1/2 -translate-y-1/2 size-10 grid place-items-center bg-paper/85 text-ink transition-opacity disabled:opacity-0 md:opacity-0 md:group-hover/gallery:opacity-100 md:disabled:group-hover/gallery:opacity-0"
              >
                <ChevronRight className="size-5" />
              </button>
              <div className="absolute bottom-3 inset-x-0 flex justify-center gap-1.5 pointer-events-none">
                {images.map((img, i) => (
                  <span key={img.url} className={cn("h-[3px] transition-all", i === imageIndex ? "w-6 bg-paper" : "w-3 bg-paper/50")} />
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Details */}
      <div className="lg:pt-2">
        <h1 className="font-display text-4xl md:text-5xl font-semibold leading-[0.95] tracking-[0.02em]">{product.name}</h1>
        <div className="mt-4 flex items-baseline gap-3" data-commerce>
          <p className="font-display text-2xl font-medium tracking-[0.04em]">{formatMoney(product.price)}</p>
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

        <dl className="mt-6 py-5 border-y border-ink/25 space-y-2.5 text-[0.74rem] font-semibold tracking-[0.16em] uppercase leading-tight max-w-md">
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
            1–5 working days locally, 1–7 working days anywhere else in Nigeria. Delivery fees are calculated at checkout
            {freeThreshold > 0 ? ` — free on orders above ${formatMoney(freeThreshold)}.` : "."}
          </Accordion>
          <Accordion title="Refunds">
            All sales are final — we don&apos;t offer refunds. Please check the size guide, or ask us on WhatsApp, before you order.
          </Accordion>
          <a href={whatsappLink(`Hi CLASSICCC, I have a question about the ${product.name}`)} target="_blank" rel="noreferrer" className="flex items-center gap-3 py-5 text-[0.74rem] font-semibold tracking-[0.16em] uppercase hover:opacity-60">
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
      <summary className="flex items-center justify-between cursor-pointer list-none text-[0.74rem] font-semibold tracking-[0.16em] uppercase">
        {title}
        <ChevronDown size={18} className="transition-transform group-open:rotate-180" />
      </summary>
      <p className="mt-3 text-[0.85rem] text-muted leading-[1.85] tracking-[0.04em]">{children}</p>
    </details>
  );
}
