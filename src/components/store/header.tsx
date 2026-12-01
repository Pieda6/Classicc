"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { Heart, Search, X } from "lucide-react";
import { useCart } from "./cart-context";
import { useWishlist } from "./wishlist-context";
import { SOCIALS } from "./social-icons";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/shop?gender=WOMEN", label: "Women", key: "WOMEN" },
  { href: "/shop?gender=MEN", label: "Men", key: "MEN" },
  { href: "/shop?category=accessories", label: "Accessories", key: "accessories" },
  { href: "/about", label: "About", key: "about" },
];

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

function NavLinks({ className }: { className?: string }) {
  const pathname = usePathname();
  const params = useSearchParams();
  const active = (key: string) =>
    key === "about"
      ? pathname === "/about"
      : pathname === "/shop" && (params.get("gender") === key || params.get("category") === key);
  return (
    <nav className={cn("flex items-center gap-10", className)}>
      {NAV.map((n) => (
        <Link
          key={n.href}
          href={n.href}
          aria-current={active(n.key) ? "page" : undefined}
          className="relative font-display text-[1.55rem] font-semibold tracking-[0.06em] leading-none pb-2 hover:opacity-60 transition-opacity after:absolute after:left-0 after:right-0 after:-bottom-1.5 after:h-[5px] after:bg-ink after:scale-x-0 after:transition-transform aria-[current=page]:after:scale-x-100"
        >
          {n.label}
        </Link>
      ))}
    </nav>
  );
}

export function Header({ user }: { user: HeaderUser }) {
  const { count, setDrawerOpen } = useCart();
  const wishlist = useWishlist();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const pathname = usePathname();
  const accountHref = user ? (user.role === "ADMIN" ? "/admin" : "/account") : "/account/login";

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  return (
    <header className="sticky top-0 z-40 bg-bg/95 backdrop-blur-sm">
      <div className="container-x">
        <div className="flex items-center h-[4.5rem] md:h-28 gap-6">
          <Link href="/" aria-label="CLASSICCC home" className="font-display text-[1.9rem] md:text-[2.9rem] font-semibold tracking-[0.06em] leading-none">
            CLASSICCC
          </Link>

          <Suspense fallback={<div className="hidden lg:block ml-14" />}>
            <NavLinks className="hidden lg:flex ml-14 xl:ml-20" />
          </Suspense>

          <div className="ml-auto flex items-center gap-4 md:gap-7">
            <button
              onClick={() => setSearchOpen(true)}
              aria-label="Search"
              className="flex items-center gap-2 md:bg-paper md:h-10 md:px-2.5 md:pr-3 hover:opacity-70 transition-opacity"
            >
              <Search size={22} strokeWidth={2.4} />
              <span className="hidden md:inline font-display text-[1.25rem] font-medium tracking-[0.1em] leading-none text-ink/80">Search</span>
            </button>
            <Link href="/wishlist" aria-label={`Wishlist, ${wishlist.items.length} items`} className="relative hidden md:block hover:opacity-60">
              <Heart size={28} strokeWidth={2.2} />
              {wishlist.items.length > 0 && <Badge n={wishlist.items.length} />}
            </Link>
            <button aria-label={`Shopping bag, ${count} items`} onClick={() => setDrawerOpen(true)} className="relative hover:opacity-60">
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

      {menuOpen && <MenuPanel onClose={() => setMenuOpen(false)} user={user} accountHref={accountHref} />}
      {searchOpen && <SearchOverlay onClose={() => setSearchOpen(false)} />}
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

function MenuPanel({ onClose, user, accountHref }: { onClose: () => void; user: HeaderUser; accountHref: string }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const links = [{ href: "/shop", label: "Shop all" }, { href: "/shop?sort=new", label: "New in" }, ...NAV, { href: "/contact", label: "Contact" }];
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
        <nav className="flex-1 overflow-y-auto px-6 md:px-10">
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
