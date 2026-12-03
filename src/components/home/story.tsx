"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { formatMoney } from "@/lib/money";
import { cn } from "@/lib/utils";
import { Magnetic, Reveal, useScrollVar } from "@/components/store/motion";

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** Map progress p from [a, b] to [0, 1]. */
const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a));

/* ------------------------------------------------------------------ chapter mark */

export function ChapterMark({ n, title, tone = "dark", progress }: { n: string; title: string; tone?: "dark" | "light"; progress?: number }) {
  return (
    <div className={cn("flex items-center gap-4 text-[0.72rem] font-semibold tracking-[0.2em] uppercase", tone === "light" ? "text-paper" : "text-ink")}>
      <span className={tone === "light" ? "text-ember" : "text-clay"}>{n}</span>
      <span className="relative block w-16 h-[2px] bg-current/25 overflow-hidden">
        <span className={cn("absolute inset-y-0 left-0", tone === "light" ? "bg-ember" : "bg-clay")} style={{ width: `${Math.round((progress ?? Number(n) / 8) * 100)}%` }} />
      </span>
      {title}
    </div>
  );
}

/* ------------------------------------------------------------------ chapter rail */

const CHAPTERS = [
  ["arrival", "Arrival"],
  ["silence", "The silence"],
  ["pieces", "The pieces"],
  ["detail", "The detail"],
  ["ghost", "Ghost"],
  ["wardrobe", "The wardrobe"],
  ["lookbook", "Lookbook"],
  ["finale", "Finale"],
] as const;

/** Fixed dots on the right edge: shows the current chapter and jumps between them. */
export function ChapterRail() {
  const [active, setActive] = useState(0);
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const els = CHAPTERS.map(([id]) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const i = els.indexOf(e.target as HTMLElement);
          if (i >= 0) {
            setActive(i);
            setDark((e.target as HTMLElement).dataset.tone === "dark");
          }
        }
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return (
    <nav aria-label="Chapters" className={cn("hidden lg:flex fixed right-5 top-1/2 -translate-y-1/2 z-30 flex-col gap-3 transition-colors duration-500", dark ? "text-paper" : "text-ink")}>
      {CHAPTERS.map(([id, label], i) => (
        <a key={id} href={`#${id}`} className="group flex items-center justify-end gap-3" aria-current={i === active ? "step" : undefined}>
          <span className="text-[0.74rem] font-semibold tracking-[0.16em] uppercase opacity-0 -translate-x-1 transition-all group-hover:opacity-100 group-hover:translate-x-0">
            {String(i + 1).padStart(2, "0")} {label}
          </span>
          <span className={cn("block h-[2px] transition-all duration-500", i === active ? (dark ? "w-8 bg-ember" : "w-8 bg-clay") : "w-3 bg-current opacity-40 group-hover:opacity-100")} />
        </a>
      ))}
    </nav>
  );
}

/* ------------------------------------------------------------------ preloader */

/** Wordmark fills while the counter runs, then a curtain lifts. Once per visit. */
export function Preloader() {
  const [phase, setPhase] = useState<"off" | "run" | "lift">("off");
  const [n, setN] = useState(0);
  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem("classiccc-intro-seen") === "1";
      sessionStorage.setItem("classiccc-intro-seen", "1");
    } catch {}
    if (seen || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    document.documentElement.dataset.intro = "run"; // tells the hero to wait for the curtain
    setPhase("run");
    const start = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const p = clamp((t - start) / 1800);
      setN(Math.round(p * 100));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const a = setTimeout(() => setPhase("lift"), 2000);
    const b = setTimeout(() => setPhase("off"), 3000);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(a);
      clearTimeout(b);
    };
  }, []);
  if (phase === "off") return null;
  return (
    <div
      aria-hidden
      className={cn("fixed inset-0 z-[95] bg-ink text-paper transition-transform duration-1000 ease-[cubic-bezier(.77,0,.18,1)]", phase === "lift" && "-translate-y-full")}
    >
      <div className="absolute inset-x-6 md:inset-x-16 top-8 flex justify-between eyebrow text-paper/50"><span>CLASSICCC — Timeless elegance</span><span>Lagos · Nigeria</span></div>
      <div className="absolute inset-0 grid place-items-center">
        <div className="relative">
          <p className="font-display font-semibold leading-[0.8] text-[13.5vw] md:text-[11vw] text-outline text-paper/25">CLASSICCC</p>
          <p className="absolute inset-0 font-display font-semibold leading-[0.8] text-[13.5vw] md:text-[11vw]" style={{ clipPath: `inset(0 ${100 - n}% 0 0)` }}>CLASSICCC</p>
        </div>
      </div>
      <p className="absolute right-6 md:right-16 bottom-6 md:bottom-10 font-display font-light text-[22vw] md:text-[9rem] leading-[0.8] tabular-nums">{String(n).padStart(3, "0")}</p>
      <p className="absolute left-6 md:left-16 bottom-8 md:bottom-12 text-[0.7rem] tracking-[0.4em] text-paper/50">MOVE IN SILENCE</p>
      <div className="absolute inset-x-6 md:inset-x-16 bottom-4 h-px bg-paper/15"><div className="h-px bg-paper" style={{ width: `${n}%` }} /></div>
    </div>
  );
}

/* ------------------------------------------------------------------ hero parallax wordmark */

/** The giant wordmark behind the model: letters rise in, then drift up as you scroll. */
export function HeroWordmark() {
  const ref = useRef<HTMLDivElement>(null);
  const [base, setBase] = useState<number | null>(null);
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setBase(reduced ? 0 : document.documentElement.dataset.intro === "run" ? 2100 : 150);
  }, []);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const y = window.scrollY;
        if (y > 1400) return; // long gone from view
        el.style.transform = `translate3d(0, ${y * -0.25}px, 0) scale(${1 + y * 0.0002})`;
        el.style.opacity = String(clamp(1 - y / 900));
      });
    };
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <div ref={ref} aria-hidden className="will-change-transform">
      <p style={{ fontStretch: "105%" }} className="flex justify-center font-display font-semibold leading-[0.8] tracking-[-0.02em] text-[14vw] md:text-[clamp(5rem,14.2vw,13.6rem)] select-none">
        {"CLASSICCC".split("").map((c, i) => (
          <span key={i} className="inline-block overflow-hidden">
            <span
              className={cn("inline-block", base !== null && "[animation:rise_1.1s_cubic-bezier(.2,.7,.2,1)_both]")}
              style={base === null ? { transform: "translateY(105%)" } : { animationDelay: `${base + i * 70}ms` }}
            >
              {c}
            </span>
          </span>
        ))}
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ 02 manifesto */

const MANIFESTO =
  "We don't believe in dressing to be noticed. We believe in dressing with a presence that cannot be ignored.";

export function Manifesto() {
  const ref = useScrollVar<HTMLElement>();
  const words = MANIFESTO.split(" ");
  return (
    <section ref={ref} id="silence" data-tone="dark" className="relative h-[260vh] bg-ink text-paper" style={{ "--n": words.length } as CSSProperties}>
      <div className="sticky top-0 h-svh overflow-hidden flex flex-col justify-center container-x">
        <div className="absolute inset-x-4 md:inset-x-10 xl:inset-x-[4.5rem] top-10 md:top-14 flex justify-between eyebrow text-paper/50">
          <span><span className="text-ember">02</span> — The silence</span>
          <span>Our story</span>
        </div>
        <p className="font-display font-medium uppercase leading-[1.02] text-[1.9rem] sm:text-4xl lg:text-[3.3rem] max-w-[20ch] lg:max-w-[26ch]">
          {words.map((w, i) => (
            <span key={i} className={w.startsWith("presence") ? "text-ember" : undefined} style={{ "--i": i, opacity: "clamp(0.16, calc((var(--p, 0) - 0.05) / 0.8 * var(--n) - var(--i) + 1), 1)" } as CSSProperties}>
              {w}{" "}
            </span>
          ))}
        </p>
        <Seal className="absolute right-4 md:right-16 bottom-16 md:bottom-20" />
        <div className="absolute left-4 md:left-10 xl:left-[4.5rem] bottom-8"><ChapterMark n="02" title="The silence" tone="light" /></div>
      </div>
    </section>
  );
}

function Seal({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" className={cn("size-28 md:size-40", className)} aria-hidden>
      <defs><path id="seal-circle" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" /></defs>
      <g style={{ transform: "rotate(calc(var(--p, 0) * 540deg))", transformOrigin: "100px 100px" }}>
        <text fill="currentColor" style={{ fontFamily: "var(--font-display)", fontWeight: 600, fontSize: 17, letterSpacing: 5.2 }}>
          <textPath href="#seal-circle">MOVE IN SILENCE • LET YOUR PRESENCE SPEAK • </textPath>
        </text>
      </g>
      <circle cx="100" cy="100" r="30" fill="none" stroke="currentColor" strokeWidth="1" />
      <text x="100" y="108" textAnchor="middle" fill="currentColor" style={{ fontFamily: "var(--font-display)", fontWeight: 600, fontSize: 22, letterSpacing: -2 }}>CCC</text>
    </svg>
  );
}

/* ------------------------------------------------------------------ 03 pieces (horizontal) */

/** A photo that fails to load leaves the plain stone tile, never a broken-image icon. */
const hideBroken = (e: React.SyntheticEvent<HTMLImageElement>) => {
  e.currentTarget.style.visibility = "hidden";
};

export type Piece = { slug: string; name: string; price: number; image: string | null; hover: string | null; category: string | null };

export function Pieces({ pieces, total }: { pieces: Piece[]; total: number }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const distance = useRef(0);
  const [height, setHeight] = useState<number | null>(null);

  // Only the row's transform, the bar and the counter change while scrolling.
  const sectionRef = useScrollVar<HTMLElement>((p) => {
    if (!distance.current) return;
    if (trackRef.current) trackRef.current.style.transform = `translate3d(${-p * distance.current}px,0,0)`;
    if (barRef.current) barRef.current.style.width = `${Math.max(4, p * 100)}%`;
    if (countRef.current) countRef.current.textContent = String(Math.min(pieces.length, Math.round(p * (pieces.length - 1)) + 1)).padStart(2, "0");
  });

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px) and (prefers-reduced-motion: no-preference)");
    const measure = () => {
      const track = trackRef.current;
      if (!track || !mq.matches) {
        distance.current = 0;
        if (track) track.style.transform = "";
        return setHeight(null);
      }
      distance.current = Math.max(0, track.scrollWidth - window.innerWidth);
      setHeight(window.innerHeight + distance.current);
    };
    measure();
    window.addEventListener("resize", measure);
    mq.addEventListener("change", measure);
    return () => {
      window.removeEventListener("resize", measure);
      mq.removeEventListener("change", measure);
    };
  }, []);

  return (
    <section ref={sectionRef} id="pieces" data-tone="light" className="relative bg-paper" style={height ? { height } : undefined}>
      <div className={cn("overflow-hidden", height ? "sticky top-0 h-svh flex flex-col justify-center" : null)}>
        <div
          ref={trackRef}
          className="flex items-start gap-6 md:gap-8 px-4 md:px-10 xl:px-[4.5rem] py-16 md:py-0 overflow-x-auto md:overflow-visible snap-x snap-mandatory md:snap-none no-scrollbar will-change-transform"
        >
          <div className="shrink-0 w-[78vw] sm:w-[22rem] md:w-[26rem] snap-start md:pr-6">
            <p className="eyebrow"><span className="text-clay">03</span> — The pieces</p>
            <h2 className="mt-4 font-display text-6xl md:text-[6.5rem] font-semibold leading-[0.85]">New<br />vibes.</h2>
            <p className="mt-6 max-w-xs text-[0.88rem] font-light leading-[1.9] tracking-[0.1em]">
              {total} pieces in our quietest palette yet. Keep scrolling — the collection moves sideways. Hover a piece to see its true colour.
            </p>
            <Link href="/shop?sort=new" className="link-underline inline-block mt-8">View all {total} pieces →</Link>
          </div>
          {pieces.map((p, i) => (
            <Link
              key={p.slug}
              href={`/product/${p.slug}`}
              data-cursor="VIEW"
              className="group shrink-0 w-[70vw] sm:w-[19rem] md:w-[21rem] snap-start"
              style={{ marginTop: height ? `${[0, 56, 16, 72, 8, 48][i % 6]}px` : undefined }}
            >
              <div className="relative aspect-[4/5] overflow-hidden bg-stone">
                {p.image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.image} alt="" loading="lazy" onError={hideBroken} className="absolute inset-0 size-full object-cover bw-img group-hover:scale-[1.04]" />
                )}
                <span className="absolute left-0 top-0 bg-clay text-paper text-[0.7rem] font-semibold tracking-[0.14em] px-2.5 py-1.5">{String(i + 1).padStart(2, "0")}</span>
              </div>
              <div className="mt-3 flex justify-between gap-3">
                <div>
                  <p className="text-[0.74rem] font-semibold tracking-[0.16em] uppercase leading-tight">{p.name}</p>
                  {p.category && <p className="text-[0.75rem] text-muted mt-0.5">{p.category}</p>}
                </div>
                <p className="text-[0.82rem] tabular-nums" data-commerce>{formatMoney(p.price)}</p>
              </div>
            </Link>
          ))}
          <Link href="/shop" className="shrink-0 w-[60vw] sm:w-72 aspect-[4/5] bg-clay text-paper flex flex-col justify-between p-7 snap-start group hover:bg-clay-dark transition-colors">
            <span className="eyebrow text-paper/60">The full collection</span>
            <span className="font-display text-5xl font-semibold leading-[0.9]">Shop<br />all →</span>
          </Link>
        </div>
        {height && (
          <div className="absolute left-0 right-0 bottom-8 px-10 xl:px-[4.5rem] flex items-center gap-6">
            <ChapterMark n="03" title="The pieces" progress={0.375} />
            <span className="ml-auto text-[0.8rem] font-semibold tracking-[0.14em] tabular-nums"><span ref={countRef}>01</span> / {String(pieces.length).padStart(2, "0")}</span>
            <div className="w-[30vw] h-[2px] bg-ink/15"><div ref={barRef} className="h-full bg-clay" style={{ width: "4%" }} /></div>
            <span className="eyebrow text-[0.75rem]">Scroll →</span>
          </div>
        )}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ 04 detail */

const HOTSPOTS = [
  { id: "collar", label: "01 — The collar", copy: "A relaxed camp collar that sits open and flat. Nothing forced.", x: 49, y: 21 },
  { id: "print", label: "02 — The back print", copy: "“Timeless Elegance” over the CLASSICCC wordmark — the statement, worn on the back.", x: 63, y: 50 },
  { id: "cut", label: "03 — The cut", copy: "Boxy through the body with a dropped shoulder and short sleeve. Easy, never sloppy.", x: 22, y: 63 },
];

export function Detail() {
  const [open, setOpen] = useState("print");
  const [showSpots, setShowSpots] = useState(false);
  const shown = useRef(false);
  const ref = useScrollVar<HTMLElement>((p) => {
    if (p > 0.5 !== shown.current) {
      shown.current = p > 0.5;
      setShowSpots(shown.current);
    }
  });
  return (
    <section ref={ref} id="detail" data-tone="dark" className="relative h-[240vh] bg-ink text-paper">
      <div className="sticky top-0 h-svh overflow-hidden">
        <div className="absolute inset-0 md:inset-y-10 md:left-[38%] md:right-10 xl:right-[4.5rem] bg-stone overflow-hidden" style={{ clipPath: "inset(calc((1 - min(var(--p, 0) / 0.55, 1)) * 32%))" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/hero-model.webp"
            alt="Close-up of the Timeless Elegance back print"
            className="absolute left-1/2 top-[-18%] w-[150%] md:w-[120%] max-w-none"
            style={{ transform: "translateX(-50%) scale(calc(1.35 - min(var(--p, 0) / 0.55, 1) * 0.25))", transformOrigin: "50% 40%" }}
          />
          {HOTSPOTS.map((h) => (
            <button
              key={h.id}
              type="button"
              onClick={() => setOpen(h.id)}
              aria-label={h.label}
              aria-pressed={open === h.id}
              data-cursor="READ"
              className={cn("absolute size-5 -ml-2.5 -mt-2.5 rounded-full bg-ember transition-all duration-700", showSpots ? "opacity-100 scale-100" : "opacity-0 scale-0")}
              style={{ left: `${h.x}%`, top: `${h.y}%`, boxShadow: "0 0 0 8px rgba(224,138,85,.3), 0 0 0 18px rgba(224,138,85,.1)" }}
            >
              <span className="absolute inset-0 rounded-full bg-ember animate-ping opacity-40" />
            </button>
          ))}
        </div>
        <div className="relative z-10 h-full container-x flex flex-col justify-end md:justify-center pb-24 md:pb-0 pointer-events-none">
          <div className="md:max-w-[32%] pointer-events-auto bg-ink/70 md:bg-transparent p-5 md:p-0 -mx-1">
            <p className="eyebrow text-paper/50"><span className="text-ember">04</span> — The detail</p>
            <h2 className="mt-4 font-display text-4xl md:text-6xl font-semibold leading-[0.9]">Made to be looked at twice.</h2>
            <div className={cn("mt-8 transition-opacity duration-700", showSpots ? "opacity-100" : "opacity-0")}>
              {HOTSPOTS.map((h) => (
                <button key={h.id} type="button" onClick={() => setOpen(h.id)} className="block w-full text-left border-t border-paper/15 py-3">
                  <span className={cn("text-[0.78rem] font-semibold tracking-[0.14em] uppercase", open === h.id ? "text-ember" : "text-paper/40")}>{h.label}</span>
                  {open === h.id && <span className="block mt-1 text-[0.82rem] text-paper/70 leading-relaxed">{h.copy}</span>}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="absolute left-4 md:left-10 xl:left-[4.5rem] bottom-8 z-10"><ChapterMark n="04" title="The detail" tone="light" /></div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ 05 ghost */

export function Ghost() {
  const ref = useScrollVar<HTMLElement>();
  return (
    <section ref={ref} id="ghost" data-tone="dark" className="relative h-[200vh] bg-[#050505] text-paper">
      <div className="sticky top-0 h-svh overflow-hidden">
        <p
          aria-hidden
          className="absolute inset-x-0 top-[16%] text-center font-display font-bold leading-[0.8] tracking-[0.04em] text-[23vw] text-outline text-ember/35 select-none"
          style={{ transform: "translateY(calc((0.5 - var(--p, 0)) * 120px))" }}
        >
          GHOST
        </p>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/brand/hero-model.webp"
          alt=""
          aria-hidden
          className="absolute left-1/2 bottom-0 h-[84%] w-auto max-w-none brightness-0 invert"
          style={{
            opacity: "calc(clamp(0, (var(--p, 0) - 0.1) / 0.5, 1) * 0.07)",
            transform: "translateX(-50%) translateY(calc((1 - clamp(0, (var(--p, 0) - 0.1) / 0.5, 1)) * 40px))",
          }}
        />
        <div className="absolute inset-x-0 top-10 md:top-14 container-x eyebrow text-paper/50"><span className="text-ember">05</span> — Behind CLASSICCC</div>
        <div className="absolute left-4 md:left-10 xl:left-[4.5rem] bottom-24 max-w-md" style={{ opacity: "clamp(0, (var(--p, 0) - 0.3) / 0.2, 1)", transform: "translateY(calc((1 - clamp(0, (var(--p, 0) - 0.3) / 0.2, 1)) * 30px))" }}>
          <p className="font-display text-3xl md:text-5xl font-semibold leading-[0.98]">Presence doesn&apos;t always need an introduction.</p>
        </div>
        <div className="absolute right-4 md:right-16 bottom-24 max-w-xs text-right" style={{ opacity: "clamp(0, (var(--p, 0) - 0.45) / 0.2, 1)" }}>
          <p className="text-[0.88rem] font-light leading-[1.9] tracking-[0.08em] text-paper/70">Mystery, individuality and quiet confidence — leaving an impression without seeking attention, standing apart without demanding recognition.</p>
          <Link href="/about" className="mt-5 inline-block link-underline text-paper">Read the story</Link>
        </div>
        <div className="absolute left-4 md:left-10 xl:left-[4.5rem] bottom-8"><ChapterMark n="05" title="Ghost" tone="light" /></div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ 06 wardrobe */

export type Door = { label: string; href: string; count: number; image: string | null };

export function Wardrobe({ doors }: { doors: Door[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const floater = useRef<HTMLImageElement>(null);
  const last = useRef(0);
  return (
    <section
      id="wardrobe"
      data-tone="light"
      className="relative bg-bg py-20 md:py-28 overflow-hidden"
      onPointerMove={(e) => {
        const el = floater.current;
        if (!el) return;
        const r = e.currentTarget.getBoundingClientRect();
        const x = e.clientX - r.left;
        el.style.transform = `translate3d(${x + 40}px, ${e.clientY - r.top - 160}px, 0) rotate(${clamp((x - last.current) * 0.6, -10, 10)}deg)`;
        last.current = x;
      }}
    >
      <div className="container-x flex justify-between eyebrow">
        <span><span className="text-clay">06</span> — The wardrobe</span>
        <span className="text-muted">Choose a door</span>
      </div>
      <ul className="mt-10 border-t border-ink">
        {doors.map((d, i) => (
          <li key={d.label} className="border-b border-ink">
            <Link
              href={d.href}
              data-cursor="ENTER"
              onPointerEnter={() => setHover(i)}
              onPointerLeave={() => setHover(null)}
              className="group relative flex items-baseline container-x py-3 md:py-4 transition-colors duration-300 hover:bg-clay hover:text-paper"
            >
              <span className="font-display font-semibold uppercase leading-[0.9] text-[10vw] md:text-[6vw] xl:text-[5.5rem] transition-transform duration-500 group-hover:translate-x-4">{d.label}</span>
              <span className="ml-3 md:ml-6 text-[0.8rem] md:text-sm tabular-nums">({String(d.count).padStart(2, "0")})</span>
              <span className="ml-auto text-[0.8rem] font-semibold tracking-[0.14em] uppercase">
                <span className="group-hover:hidden">{String(i + 1).padStart(2, "0")}</span>
                <span className="hidden group-hover:inline">Enter →</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={floater}
        src={(hover !== null && doors[hover]?.image) || doors.find((d) => d.image)?.image || ""}
        alt=""
        aria-hidden
        className={cn(
          "pointer-events-none absolute left-0 top-0 hidden md:block w-60 aspect-[4/5] object-cover shadow-[0_40px_60px_-20px_rgba(0,0,0,0.5)] z-10 transition-opacity duration-200",
          hover !== null && doors[hover]?.image ? "opacity-100" : "opacity-0",
        )}
      />
      <div className="container-x mt-10"><ChapterMark n="06" title="The wardrobe" /></div>
    </section>
  );
}

/* ------------------------------------------------------------------ 07 lookbook strip */

export function LookbookStrip({ images }: { images: string[] }) {
  const ref = useScrollVar<HTMLElement>();
  const speeds = [-50, 50, -30, 70];
  const marquee = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let onScreen = false;
    const io = new IntersectionObserver(([e]) => (onScreen = e.isIntersecting));
    if (marquee.current) io.observe(marquee.current);
    // The band speeds up with scroll velocity and reverses when you scroll back up.
    let x = 0, lastY = window.scrollY, v = 1, raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!onScreen) return;
      const y = window.scrollY;
      const dy = y - lastY;
      lastY = y;
      v += ((dy === 0 ? Math.sign(v) || 1 : Math.sign(dy) * (1 + Math.min(12, Math.abs(dy) / 4))) - v) * 0.08;
      x -= v * 0.9;
      const el = marquee.current;
      if (el) {
        const w = el.scrollWidth / 2;
        if (x < -w) x += w;
        if (x > 0) x -= w;
        el.style.transform = `translate3d(${x}px,0,0)`;
      }
    };
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, []);
  const words = "TIMELESS ELEGANCE ✦ MOVE IN SILENCE ✦ LET YOUR PRESENCE SPEAK ✦ ";
  return (
    <section ref={ref} id="lookbook" data-tone="light" className="relative bg-paper pb-24">
      <div className="bg-clay text-paper py-5 md:py-7 overflow-hidden whitespace-nowrap" aria-hidden>
        <div ref={marquee} className="inline-flex will-change-transform font-display font-semibold text-5xl md:text-[5.5rem] leading-none">
          <span className="pr-8">{words}</span>
          <span className="pr-8 text-outline">{words}</span>
          <span className="pr-8">{words}</span>
          <span className="pr-8 text-outline">{words}</span>
        </div>
      </div>
      <div className="container-x mt-14 flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="eyebrow"><span className="text-clay">07</span> — Lookbook, Vol. 01</p>
          <h2 className="mt-3 font-display text-5xl md:text-6xl font-semibold leading-[0.9]">The looks.</h2>
        </div>
        <Magnetic><Link href="/lookbook" className="btn btn-dark" data-cursor="OPEN">Open the lookbook</Link></Magnetic>
      </div>
      <div className="container-x mt-20 grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 items-start">
        {images.slice(0, 4).map((src, i) => (
          <Link
            key={src + i}
            href="/lookbook"
            data-cursor="LOOK"
            className={cn("group relative block overflow-hidden bg-stone", i % 2 ? "aspect-[3/4] md:mt-24" : "aspect-[4/5]")}
            style={{ transform: `translate3d(0, calc((0.5 - var(--p, 0)) * ${speeds[i]}px), 0)` }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt="" loading="lazy" onError={hideBroken} className={cn("absolute inset-0 size-full bw-img group-hover:scale-[1.03]", src.includes("hero-model") ? "object-contain object-bottom" : "object-cover")} />
            <span className="absolute left-3 bottom-3 eyebrow bg-paper px-2.5 py-1">Look {String(i + 1).padStart(2, "0")}</span>
          </Link>
        ))}
      </div>
      <div className="container-x mt-16"><ChapterMark n="07" title="Lookbook" /></div>
    </section>
  );
}

/* ------------------------------------------------------------------ 08 finale */

export function Finale() {
  return (
    <section id="finale" data-tone="dark" className="relative bg-ink text-paper pt-20 md:pt-28 overflow-hidden">
      <div className="container-x grid md:grid-cols-[1.2fr_1fr] gap-12 items-end">
        <Reveal>
          <p className="eyebrow text-paper/50"><span className="text-ember">08</span> — Let your presence speak</p>
          <h2 className="mt-5 font-display text-5xl md:text-[5.5rem] font-semibold leading-[0.9]">Move in<br />silence<span className="text-ember">.</span></h2>
        </Reveal>
        <Reveal delay={120} className="space-y-6">
          <p className="text-[0.9rem] font-light leading-[1.9] tracking-[0.08em] text-paper/70 max-w-md">
            CLASSICCC exists for those who appreciate more than fashion — those who understand that true style is a reflection of character.
          </p>
          <div className="flex flex-wrap gap-3">
            <Magnetic><Link href="/shop" className="btn btn-clay hover:bg-ember hover:border-ember">Shop the collection</Link></Magnetic>
            <Magnetic><Link href="/about" className="btn border border-paper/60 text-paper hover:bg-paper hover:text-ink">Our story</Link></Magnetic>
          </div>
        </Reveal>
      </div>
      <div className="container-x mt-16 grid grid-cols-2 md:grid-cols-4 border-t border-paper/15">
        {[
          ["Nationwide", "1–7 working days, 36 states + FCT"],
          ["Every detail", "Every piece carries intention"],
          ["Secure payment", "Paystack · card, transfer, USSD"],
          ["Private by design", "We never share your data"],
        ].map(([t, c]) => (
          <div key={t} className="py-6 pr-4 border-b md:border-b-0 border-paper/15">
            <p className="text-[0.78rem] font-semibold tracking-[0.16em] uppercase text-ember">{t}</p>
            <p className="text-[0.78rem] text-paper/55 mt-1">{c}</p>
          </div>
        ))}
      </div>
      <p aria-hidden className="mt-10 flex justify-center font-display font-semibold leading-[0.78] text-[12.5vw] -mb-[1.6vw] select-none">
        {"CLASSICCC".split("").map((c, i) => (
          <Reveal key={i} as="span" delay={i * 60} y={80} className="inline-block">{c}</Reveal>
        ))}
      </p>
    </section>
  );
}
