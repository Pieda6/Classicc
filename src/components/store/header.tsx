"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Heart, Search, X } from "lucide-react";
import { useCart } from "./cart-context";
import { useWishlist } from "./wishlist-context";
import { SOCIALS } from "./social-icons";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/shop?gender=WOMEN", label: "Women", key: "WOMEN" },
  { href: "/shop?gender=MEN", label: "Men", key: "MEN" },
  { href: "/shop", label: "Collection", key: "shop", mega: true },
  { href: "/lookbook", label: "Lookbook", key: "lookbook" },
  { href: "/about", label: "Story", key: "about" },
];

const GROUPS = [
  { key: "CLOTHING", label: "Clothing" },
  { key: "FOOTWEAR", label: "Footwear" },
  { key: "ACCESSORIES", label: "Accessories" },
];

export type NavCategory = { name: string; slug: string; group: string };
type HeaderUser = { name: string; role: string } | null;

/* Line icons drawn to match the editorial reference (heavier strokes than lucide). */
function BagIcon({ size = 30 }: { size?: number }) {
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinejoin="round" aria-hidden>
      <path d="M6 11h20l-1.6 17H7.6Z" />
      <path d="M11.5 11V8.5a4.5 4.5 0 0 1 9 0V11" />
    </svg>
  );
}
function PersonIcon({ size = 32 }: { size?: number }) {
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" aria-hidden>
      <circle cx="16" cy="9" r="4.2" fill="currentColor" stroke="none" />
      <path d="M4.5 27.5c2.2-5.6 6.4-8.5 11.5-8.5s9.3 2.9 11.5 8.5" />
    </svg>
  );
}
function MenuIcon() {
  return (
    <span className="flex flex-col items-center gap-[3px]" aria-hidden>
      <span className="font-sans text-[0.62rem] font-medium tracking-[0.04em] leading-none mb-[2px]">MENU</span>
      <span className="block w-9 h-[4px] bg-current" />
      <span className="block w-9 h-[4px] bg-current" />
    </span>
  );
}

function NavLinks({ className, categories }: { className?: string; categories: NavCategory[] }) {
  const pathname = usePathname();
  const params = useSearchParams();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname, params]);
  const active = (key: string) => {
    if (key === "about" || key === "lookbook") return pathname === `/${key}`;
    if (key === "shop") return pathname === "/shop" && !params.get("gender");
    return pathname === "/shop" && params.get("gender") === key;
  };
  return (
    <nav className={cn("flex items-center gap-7 2xl:gap-10", className)} onMouseLeave={() => setOpen(false)}>
      {NAV.map((n) => (
        <Link
          key={n.href}
          href={n.href}
          onMouseEnter={() => setOpen(Boolean(n.mega))}
          onFocus={() => setOpen(Boolean(n.mega))}
          aria-current={active(n.key) ? "page" : undefined}
          aria-expanded={n.mega ? open : undefined}
          className="relative font-display text-[1.3rem] 2xl:text-[1.55rem] font-semibold tracking-[0.06em] leading-none pb-2 hover:opacity-60 transition-opacity after:absolute after:left-0 after:right-0 after:-bottom-1.5 after:h-[5px] after:bg-ink after:scale-x-0 after:transition-transform aria-[current=page]:after:scale-x-100"
        >
          {n.label}
        </Link>
      ))}
      {open && (
        <div className="absolute left-0 right-0 top-full bg-bg border-t border-ink/10 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.35)] animate-fade-up [animation-duration:250ms]">
          <div className="container-x py-10 grid grid-cols-[repeat(3,1fr)_1.2fr] gap-10">
            {GROUPS.map((g) => (
              <div key={g.key}>
                <Link href={`/shop?group=${g.key.toLowerCase()}`} className="eyebrow border-b-2 border-ink pb-1">{g.label}</Link>
                <ul className="mt-5 space-y-2.5">
                  {categories
                    .filter((c) => c.group === g.key)
                    .map((c) => (
                      <li key={c.slug}>
                        <Link href={`/shop?category=${c.slug}`} className="text-[0.88rem] tracking-[0.04em] hover:underline underline-offset-4">{c.name}</Link>
                      </li>
                    ))}
                </ul>
              </div>
            ))}
            <div className="grid grid-cols-2 gap-3 self-start">
              {[
                { href: "/shop?sort=new", label: "New in" },
                { href: "/shop?sale=1", label: "Sale" },
                { href: "/shop?featured=1", label: "Trending" },
                { href: "/lookbook", label: "Lookbook" },
              ].map((l) => (
                <Link key={l.href} href={l.href} className="bg-ink text-paper font-display text-xl font-semibold tracking-[0.08em] uppercase px-4 py-5 hover:bg-[#2b2c2f]">
                  {l.label} →
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}

/** Shop / Admire: Admire hides prices, bags and buy panels for visitors who only want to look. */
export function ModeToggle({ className }: { className?: string }) {
  const [mode, setMode] = useState<"shop" | "admire">("shop");
  useEffect(() => {
    setMode(document.documentElement.dataset.mode === "admire" ? "admire" : "shop");
  }, []);
  const choose = (m: "shop" | "admire") => {
    setMode(m);
    document.documentElement.dataset.mode = m;
    try {
      localStorage.setItem("classiccc-mode", m);
    } catch {}
  };
  return (
    <div role="group" aria-label="Browsing mode" className={cn("flex border-[1.5px] border-ink h-9 font-display text-[0.85rem] font-semibold tracking-[0.16em]", className)}>
      {(["shop", "admire"] as const).map((m) => (
        <button key={m} type="button" aria-pressed={mode === m} onClick={() => choose(m)} className={cn("px-3 uppercase transition-colors", mode === m ? "bg-ink text-paper" : "hover:bg-paper")}>
          {m}
        </button>
      ))}
    </div>
  );
}

export function Header({ user, categories }: { user: HeaderUser; categories: NavCategory[] }) {
  const { count, setDrawerOpen } = useCart();
  const wishlist = useWishlist();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const pathname = usePathname();
  const accountHref = user ? (user.role === "ADMIN" ? "/admin" : "/account") : "/account/login";

  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  // Step out of the way while scrolling down; come back as soon as you scroll up.
  useEffect(() => {
    let last = window.scrollY;
    let hiddenNow = false;
    const on = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < 6) return;
      const next = y > 240 && y > last;
      last = y;
      if (next !== hiddenNow) {
        hiddenNow = next;
        setHidden(next);
      }
    };
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <header className={cn("sticky top-0 z-40 bg-bg transition-transform duration-500 ease-[cubic-bezier(.2,.7,.2,1)]", hidden && !menuOpen && !searchOpen && "-translate-y-full")}>
      <div className="container-x">
        <div className="flex items-center h-[4.5rem] md:h-28 gap-6">
          <Link href="/" aria-label="CLASSICCC home" className="font-display text-[1.9rem] md:text-[2.9rem] font-semibold tracking-[0.06em] leading-none">
            CLASSICCC
          </Link>

          <Suspense fallback={<div className="hidden lg:block ml-12" />}>
            <NavLinks className="hidden lg:flex ml-10 2xl:ml-16" categories={categories} />
          </Suspense>

          <div className="ml-auto flex items-center gap-4 md:gap-5 2xl:gap-6">
            <ModeToggle className="hidden xl:flex" />
            <button
              onClick={() => setSearchOpen(true)}
              aria-label="Search"
              className="flex items-center gap-2 2xl:border 2xl:border-line 2xl:h-10 2xl:px-2.5 2xl:pr-3 hover:opacity-70 transition-opacity"
            >
              <Search size={22} strokeWidth={2.4} />
              <span className="hidden 2xl:inline font-display text-[1.25rem] font-medium tracking-[0.1em] leading-none text-ink/80">Search</span>
            </button>
            <Link href="/wishlist" data-commerce aria-label={`Wishlist, ${wishlist.items.length} items`} className="relative hidden md:block hover:opacity-60">
              <Heart size={28} strokeWidth={2.2} />
              {wishlist.items.length > 0 && <Badge n={wishlist.items.length} />}
            </Link>
            <button data-commerce aria-label={`Shopping bag, ${count} items`} onClick={() => setDrawerOpen(true)} className="relative hover:opacity-60">
              <BagIcon />
              {count > 0 && <Badge n={count} />}
            </button>
            <Link href={accountHref} aria-label={user ? "Your account" : "Log in"} className="hidden sm:block hover:opacity-60">
              <PersonIcon />
            </Link>
            <button aria-label="Open menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(true)} className="hover:opacity-60">
              <MenuIcon />
            </button>
          </div>
        </div>
      </div>

      {/* Portalled: the header slides (a transform), which would otherwise trap these fixed overlays inside it. */}
      {menuOpen && createPortal(<MenuPanel onClose={() => setMenuOpen(false)} user={user} accountHref={accountHref} categories={categories} />, document.body)}
      {searchOpen && createPortal(<SearchOverlay onClose={() => setSearchOpen(false)} />, document.body)}
    </header>
  );
}

function Badge({ n }: { n: number }) {
  return (
    <span className="absolute -top-1.5 -right-2 min-w-5 h-5 px-1 bg-ink text-paper font-display text-[0.8rem] font-semibold grid place-items-center leading-none">
      {n}
    </span>
  );
}

function MenuPanel({ onClose, user, accountHref, categories }: { onClose: () => void; user: HeaderUser; accountHref: string; categories: NavCategory[] }) {
  const [group, setGroup] = useState<string | null>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const links = [
    { href: "/shop?sort=new", label: "New in" },
    { href: "/shop?gender=WOMEN", label: "Women" },
    { href: "/shop?gender=MEN", label: "Men" },
    { href: "/shop", label: "Shop all" },
    { href: "/shop?sale=1", label: "Sale" },
    { href: "/lookbook", label: "Lookbook" },
    { href: "/about", label: "Our story" },
    { href: "/track", label: "Track an order" },
    { href: "/contact", label: "Contact" },
  ];
  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Menu">
      <div className="absolute inset-0 bg-ink/40" onClick={onClose} />
      <div className="absolute right-0 top-0 h-full w-full max-w-md bg-bg flex flex-col animate-fade-up [animation-duration:350ms]">
        <div className="flex items-center justify-between px-6 md:px-10 h-[4.5rem] md:h-28">
          <span className="font-display text-2xl font-semibold tracking-[0.06em]">CLASSICCC</span>
          <button aria-label="Close menu" onClick={onClose} className="size-11 grid place-items-center hover:bg-paper">
            <X size={26} strokeWidth={2.2} />
          </button>
        </div>
        <nav className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-6 md:px-10 pb-6">
          <ModeToggle className="mb-4 w-max" />
          {GROUPS.map((g) => (
            <div key={g.key} className="border-b border-line">
              <button type="button" onClick={() => setGroup(group === g.key ? null : g.key)} aria-expanded={group === g.key} className="w-full flex justify-between items-center py-3.5 font-display text-[2rem] font-semibold tracking-[0.04em] uppercase leading-none">
                {g.label} <span className="text-xl">{group === g.key ? "−" : "+"}</span>
              </button>
              {group === g.key && (
                <ul className="pb-4 grid grid-cols-2 gap-x-4 gap-y-2">
                  <li className="col-span-2"><Link href={`/shop?group=${g.key.toLowerCase()}`} onClick={onClose} className="text-sm underline underline-offset-4">All {g.label.toLowerCase()}</Link></li>
                  {categories.filter((c) => c.group === g.key).map((c) => (
                    <li key={c.slug}><Link href={`/shop?category=${c.slug}`} onClick={onClose} className="text-sm text-muted hover:text-ink">{c.name}</Link></li>
                  ))}
                </ul>
              )}
            </div>
          ))}
          {links.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              onClick={onClose}
              className="block py-3.5 border-b border-line font-display text-[2rem] font-semibold tracking-[0.04em] leading-none hover:pl-2 transition-[padding]"
            >
              {n.label}
            </Link>
          ))}
          <div className="mt-8 grid grid-cols-2 gap-3">
            <Link href={accountHref} onClick={onClose} className="btn btn-dark">
              {user ? (user.role === "ADMIN" ? "Admin" : "My account") : "Log in"}
            </Link>
            <Link href="/wishlist" onClick={onClose} className="btn btn-light">
              Wishlist
            </Link>
          </div>
        </nav>
        <div className="px-6 md:px-10 py-6 flex gap-6">
          {SOCIALS.map(({ label, href, Icon }) => (
            <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label} className="hover:opacity-60">
              <Icon />
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}

function SearchOverlay({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const ref = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState("");
  useEffect(() => {
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-ink/40" onClick={onClose} />
      <div className="relative bg-bg animate-fade-up [animation-duration:300ms]">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            router.push(`/shop${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ""}`);
            onClose();
          }}
          className="container-x flex items-center gap-4 h-[4.5rem] md:h-28"
        >
          <Search size={26} strokeWidth={2.4} className="shrink-0" />
          <input
            ref={ref}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="SEARCH"
            aria-label="Search products"
            className="flex-1 min-w-0 bg-transparent outline-none font-display text-2xl md:text-4xl font-medium tracking-[0.08em] uppercase placeholder:text-ink/30"
          />
          <button aria-label="Close search" type="button" onClick={onClose} className="size-11 grid place-items-center hover:bg-paper">
            <X size={26} strokeWidth={2.2} />
          </button>
        </form>
      </div>
    </div>
  );
}
