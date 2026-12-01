import Link from "next/link";
import { site } from "@/lib/site";
import { SOCIALS } from "./social-icons";

const cols = [
  {
    title: "Shop",
    links: [
      ["/shop", "Shop all"],
      ["/shop?gender=WOMEN", "Women"],
      ["/shop?gender=MEN", "Men"],
      ["/shop?category=accessories", "Accessories"],
    ],
  },
  {
    title: "Help",
    links: [
      ["/policies/delivery", "Delivery information"],
      ["/policies/returns", "Returns & refunds"],
      ["/account", "Track your order"],
      ["/contact", "Contact us"],
    ],
  },
  {
    title: "Company",
    links: [
      ["/about", "Our story"],
      ["/policies/privacy", "Privacy policy"],
      ["/policies/terms", "Terms & conditions"],
    ],
  },
];

export function Footer() {
  return (
    <footer className="bg-stone mt-24 pb-20 md:pb-0 overflow-hidden">
      <div className="container-x pt-16 grid gap-12 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div>
          <p className="font-display text-4xl font-semibold tracking-[0.06em]">CLASSICCC</p>
          <p className="mt-4 text-sm text-muted max-w-xs leading-relaxed tracking-[0.06em]">{site.tagline}</p>
          <div className="mt-6 space-y-1 text-[0.82rem] text-muted">
            <p>{site.address}</p>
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
              {c.links.map(([href, label]) => (
                <li key={href}>
                  <Link href={href} className="text-muted hover:text-ink">{label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="container-x mt-14 flex flex-col md:flex-row gap-2 justify-between font-display text-[0.85rem] tracking-[0.12em] uppercase text-muted border-t border-ink/15 pt-6 pb-4">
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
