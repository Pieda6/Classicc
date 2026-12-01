"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "./cart-context";
import { HeartButton } from "./heart-button";
import { ColorSwatches, SizeBoxes } from "./variant-pickers";
import { formatMoney } from "@/lib/money";

export type HeroProduct = {
  id: string;
  slug: string;
  name: string;
  price: number;
  image: string | null;
  code: string;
  colors: { name: string; hex: string }[];
  sizes: string[];
  variants: { id: string; size: string; color: string; stock: number }[];
};

/** Quick-buy panel on the home hero: colour, size and add to bag for a featured piece. */
export function HeroBuyPanel({ product }: { product: HeroProduct }) {
  const { add, setDrawerOpen } = useCart();
  const firstAvailable = product.variants.find((v) => v.stock > 0);
  const [color, setColor] = useState(firstAvailable?.color ?? product.colors[0]?.name ?? "");
  const [size, setSize] = useState<string | null>(product.sizes.length === 1 ? product.sizes[0] : null);
  const [error, setError] = useState<string | null>(null);

  const stockFor = (s: string) => product.variants.find((v) => v.color === color && v.size === s)?.stock ?? 0;
  const variant = product.variants.find((v) => v.color === color && v.size === size);
  const soldOut = !firstAvailable;

  function addToBag() {
    setError(null);
    if (!size) return setError("Choose your size first.");
    if (!variant || variant.stock === 0) return setError("That size is sold out in this colour.");
    add({
      variantId: variant.id,
      productId: product.id,
      slug: product.slug,
      name: product.name,
      image: product.image,
      size: variant.size,
      color: variant.color,
      unitPrice: product.price,
      maxStock: variant.stock,
    });
    setDrawerOpen(true);
  }

  return (
    <div className="w-full">
      {product.colors.length > 0 && (
        <>
          <p className="eyebrow mb-3">Choose your color</p>
          <ColorSwatches
            colors={product.colors}
            value={color}
            size="sm"
            onChange={(c) => {
              setColor(c);
              setError(null);
              if (size && (product.variants.find((v) => v.color === c && v.size === size)?.stock ?? 0) === 0) setSize(null);
            }}
          />
          <hr className="mt-5 border-ink/25" />
        </>
      )}

      <dl className="py-5 space-y-2.5 font-display text-[1.1rem] font-semibold tracking-[0.1em] uppercase leading-tight">
        <dt className="sr-only">Style number</dt>
        <dd>#{product.code}</dd>
        <dt className="sr-only">Piece</dt>
        <dd>
          <Link href={`/product/${product.slug}`} className="hover:underline underline-offset-4">{product.name}</Link>
        </dd>
        <dt className="sr-only">Price</dt>
        <dd>Price: {formatMoney(product.price)}</dd>
      </dl>
      <hr className="border-ink/25" />

      <p className="eyebrow mt-6 mb-3">Choose your size</p>
      <SizeBoxes
        compact
        sizes={product.sizes}
        value={size}
        isOut={(s) => stockFor(s) === 0}
        onChange={(s) => {
          setSize(s);
          setError(null);
        }}
      />

      <div className="mt-5 flex gap-2.5">
        <button type="button" onClick={addToBag} disabled={soldOut} className="btn btn-dark flex-1 min-w-0 !px-3 h-14 !text-[0.95rem] !tracking-[0.08em] !whitespace-normal leading-tight text-center">
          {soldOut ? "Sold out" : "Add to your shopping bag"}
        </button>
        <HeartButton
          className="!size-14 !bg-ink !text-paper hover:!bg-[#2b2c2f] shrink-0"
          item={{ slug: product.slug, name: product.name, price: product.price, image: product.image }}
        />
      </div>
      {error && (
        <p className="mt-3 text-[0.8rem] text-danger" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
