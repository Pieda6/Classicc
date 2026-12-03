import Link from "next/link";
import { site } from "@/lib/site";
import { SOCIALS } from "./social-icons";
import { NewsletterForm } from "./newsletter-form";
import type { NavCategory } from "./header";

const cols = [
  {
    title: "Shop",
    links: [
      ["/shop?sort=new", "New in"],
      ["/shop?gender=WOMEN", "Women"],
      ["/shop?gender=MEN", "Men"],
      ["/shop?group=footwear", "Footwear"],
      ["/shop?group=accessories", "Accessories"],
      ["/shop?sale=1", "Sale"],
      ["/lookbook", "Lookbook"],
    ],
  },
  {
    title: "Help",
    links: [
      ["/faq", "FAQ"],
      ["/size-guide", "Size guide"],
      ["/track", "Track an order"],
      ["/policies/delivery", "Delivery"],
      ["/policies/returns", "Refund policy"],
      ["/care", "Garment care"],
      ["/contact", "Contact us"],
    ],
  },
  {
    title: "House",
    links: [
      ["/about", "Our story"],
      ["/account", "My account"],
      ["/wishlist", "Wishlist"],
      ["/policies/privacy", "Privacy policy"],
      ["/policies/cookies", "Cookie policy"],
      ["/policies/terms", "Terms & conditions"],
    ],
  },
];

/** "/shop?group=footwear" → "FOOTWEAR", so links to empty sections can be hidden. */
const groupHref = (href: string) => href.match(/group=(\w+)/)?.[1].toUpperCase();

export function Footer({ categories = [] }: { categories?: NavCategory[] }) {
  return (
    <footer className="bg-paper border-t border-ink/10 mt-24 pb-20 md:pb-0 overflow-hidden">
      <div className="container-x pt-16 pb-12 grid gap-10 md:grid-cols-[1.2fr_1fr] items-end border-b border-ink/15">
        <div>
          <p className="eyebrow text-muted">Let your presence speak</p>
          <p className="mt-3 font-display text-4xl md:text-5xl font-semibold leading-[0.95]">Join the silence.</p>
        </div>
        <NewsletterForm source="footer" />
      </div>
      <div className="container-x pt-14 grid gap-12 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div>
          <p className="font-display text-4xl font-semibold tracking-[0.06em]">CLASSICCC</p>
          <p className="mt-4 text-sm text-muted max-w-xs leading-relaxed tracking-[0.06em]">{site.tagline}</p>
          <div className="mt-6 space-y-1 text-[0.82rem] text-muted">
            {site.address && <p>{site.address}</p>}
            <p>
              <a href={`mailto:${site.email}`} className="hover:text-ink">{site.email}</a> ·{" "}
              <a href={`tel:${site.phone.replace(/\s/g, "")}`} className="hover:text-ink">{site.phone}</a>
            </p>
          </div>
          <div className="mt-7 flex gap-6">
            {SOCIALS.map(({ label, href, Icon }) => (
              <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={`CLASSICCC on ${label}`} className="hover:opacity-60">
                <Icon />
              </a>
            ))}
          </div>
        </div>
        {cols.map((c) => (
          <div key={c.title}>
            <p className="eyebrow mb-4">{c.title}</p>
            <ul className="space-y-2.5 text-[0.85rem]">
              {c.links.filter(([href]) => !groupHref(href) || categories.some((x) => x.group === groupHref(href))).map(([href, label]) => (
                <li key={href}>
                  <Link href={href} className="text-muted hover:text-ink">{label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      {categories.length > 0 && (
        <div className="container-x mt-12 flex flex-wrap gap-x-5 gap-y-2 text-[0.78rem] text-muted">
          <span className="eyebrow text-ink mr-2">Categories</span>
          {categories.map((c) => (
            <Link key={c.slug} href={`/shop?category=${c.slug}`} className="hover:text-ink">{c.name}</Link>
          ))}
        </div>
      )}
      <div className="container-x mt-10 flex flex-col md:flex-row gap-2 justify-between text-[0.7rem] font-semibold tracking-[0.14em] uppercase text-muted border-t border-ink/15 pt-6 pb-4">
        <p>© {new Date().getFullYear()} {site.name}. All rights reserved.</p>
        <p>Secure payments powered by Paystack</p>
      </div>
      <p
        aria-hidden
        className="font-sans font-medium text-center leading-[0.78] tracking-[-0.04em] text-transparent select-none -mb-[1.6vw] text-[15.5vw] lowercase"
        style={{ WebkitTextStroke: "1px rgba(10,10,10,0.14)" }}
      >
        classiccc.
      </p>
    </footer>
  );
}
