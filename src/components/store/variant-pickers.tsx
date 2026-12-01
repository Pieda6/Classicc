"use client";

import { cn } from "@/lib/utils";

/** Square colour swatches with a heavy underline on the selected one and the name beneath. */
export function ColorSwatches({
  colors,
  value,
  onChange,
  size = "md",
}: {
  colors: { name: string; hex: string }[];
  value: string;
  onChange: (name: string) => void;
  size?: "sm" | "md";
}) {
  return (
    <div className="flex flex-wrap gap-x-5 gap-y-4">
      {colors.map((c) => {
        const active = c.name === value;
        return (
          <button
            key={c.name}
            type="button"
            onClick={() => onChange(c.name)}
            aria-label={c.name}
            aria-pressed={active}
            className="group flex flex-col items-start text-left"
          >
            <span
              className={cn("block border border-ink/10 transition-transform group-hover:-translate-y-0.5", size === "sm" ? "size-12" : "size-14")}
              style={{ background: c.hex }}
            />
            <span className={cn("block mt-1.5 h-[5px] w-full transition-colors", active ? "bg-ink" : "bg-transparent")} />
            <span
              className={cn(
                "mt-2 font-display text-[1.05rem] font-semibold tracking-[0.1em] uppercase leading-none max-w-[4.5rem] truncate",
                active ? "text-ink" : "text-ink/60",
              )}
            >
              {c.name}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/** Square size boxes. Sold-out sizes are struck through and disabled. */
export function SizeBoxes({
  sizes,
  value,
  onChange,
  isOut,
  compact,
}: {
  sizes: string[];
  value: string | null;
  onChange: (size: string) => void;
  isOut: (size: string) => boolean;
  compact?: boolean;
}) {
  return (
    <div className={cn(compact ? "grid grid-cols-6 gap-2" : "flex flex-wrap gap-3")}>
      {sizes.map((s) => {
        const out = isOut(s);
        return (
          <button
            key={s}
            type="button"
            onClick={() => onChange(s)}
            disabled={out}
            aria-pressed={value === s}
            aria-label={out ? `${s} (sold out)` : s}
            className={cn(
              "size-box",
              compact && "!min-w-0 !h-auto aspect-square !text-[1.15rem]",
              out && "opacity-35 line-through cursor-not-allowed hover:!border-line",
            )}
          >
            {s}
          </button>
        );
      })}
    </div>
  );
}
