import Link from "next/link";
import type { Metadata } from "next";
import { ChevronDown } from "lucide-react";
import { site, whatsappLink } from "@/lib/site";
import { PageIntro } from "@/components/store/page-intro";

export const metadata: Metadata = { title: "FAQ", description: "Answers about orders, delivery across Nigeria, returns, sizing and your account." };

const SECTIONS: { title: string; items: [string, React.ReactNode][] }[] = [
  {
    title: "Orders & payment",
    items: [
      ["How do I pay?", "At checkout you're taken to Paystack's secure page, where you can pay by card, bank transfer or USSD. We never see your card details."],
      ["Is my order confirmed straight away?", "Yes — as soon as Paystack confirms your payment we email your order number and receipt."],
      ["Can I change or cancel my order?", <>Message us within 2 hours of ordering on <a href={whatsappLink()} className="underline">WhatsApp</a> and we&apos;ll do our best before it is packed.</>],
      ["Do you offer discount codes?", "From time to time — subscribers hear first. Enter a code in the box at checkout; one code per order."],
    ],
  },
  {
    title: "Delivery",
    items: [
      ["Where do you deliver?", "To all 36 states and the FCT. Choose your state at checkout to see the exact fee and time before paying."],
      ["How long does it take?", "Lagos 1–2 business days, most other states 2–5 business days. Orders placed before 12pm on weekdays leave the same day."],
      ["Is delivery ever free?", <>Yes — above a set order total, which can differ by state. Checkout shows how much more you need. Full list on our <Link href="/policies/delivery" className="underline">delivery page</Link>.</>],
      ["How do I track my parcel?", <>Use <Link href="/track" className="underline">Track an order</Link> with your order number and email, or open My Account.</>],
    ],
  },
  {
    title: "Returns & exchanges",
    items: [
      ["What is your returns policy?", <>Unworn items with tags can be returned within 7 days of delivery. Details on our <Link href="/policies/returns" className="underline">returns page</Link>.</>],
      ["Can I exchange for another size?", "Yes, subject to stock — and we cover delivery on your first exchange."],
      ["When will I get my refund?", "Within 3 business days of receiving the item, back to your original payment method. Banks take 5–10 days to show it."],
    ],
  },
  {
    title: "Sizing & care",
    items: [
      ["How do your pieces fit?", <>Most shirts and tees are cut relaxed and boxy. Each product lists its fit, and our <Link href="/size-guide" className="underline">size guide</Link> has full measurements.</>],
      ["I'm between sizes.", "Take the larger size for a relaxed look, the smaller for a closer fit — or message us your height and weight and we'll advise."],
      ["How should I wash my pieces?", <>See our <Link href="/care" className="underline">garment care guide</Link>. Printed pieces should always be washed inside out, cold.</>],
    ],
  },
  {
    title: "Account & privacy",
    items: [
      ["Why do I need an account?", "CLASSICCC is a members' house: your account unlocks the full collection, saved addresses, order tracking and first access to drops."],
      ["Do you share my information?", <>No. We never sell or share your personal information. Read our <Link href="/policies/privacy" className="underline">privacy policy</Link>.</>],
      ["How do I delete my account?", <>Email <a href={`mailto:${site.email}`} className="underline">{site.email}</a> from your account email and we&apos;ll delete it within 30 days.</>],
    ],
  },
];

export default function FaqPage() {
  return (
    <>
      <PageIntro eyebrow="Help" title="Questions." intro="Everything about ordering, delivery across Nigeria, returns and fit. Still unsure? We reply on WhatsApp within the hour during opening times." />
      <div className="container-x mt-14 grid lg:grid-cols-[260px_1fr] gap-10 items-start">
        <nav className="hidden lg:flex flex-col gap-2 sticky top-36">
          {SECTIONS.map((s, i) => (
            <a key={s.title} href={`#s${i}`} className="eyebrow text-muted hover:text-ink">{String(i + 1).padStart(2, "0")} — {s.title}</a>
          ))}
        </nav>
        <div className="space-y-14">
          {SECTIONS.map((s, i) => (
            <section key={s.title} id={`s${i}`} className="scroll-mt-36">
              <h2 className="font-display text-3xl font-semibold border-b-2 border-ink pb-3">{s.title}</h2>
              <div className="divide-y divide-ink/15">
                {s.items.map(([q, a]) => (
                  <details key={q} className="group py-5">
                    <summary className="flex items-center justify-between gap-4 cursor-pointer list-none font-display text-[1.15rem] font-semibold tracking-[0.04em] uppercase">
                      {q}
                      <ChevronDown size={20} className="shrink-0 transition-transform group-open:rotate-180" />
                    </summary>
                    <div className="mt-3 max-w-2xl text-[0.9rem] text-muted leading-[1.85]">{a}</div>
                  </details>
                ))}
              </div>
            </section>
          ))}
          <div className="bg-ink text-paper p-8 md:p-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <p className="font-display text-3xl font-semibold leading-none">Still have a question?</p>
            <div className="flex gap-3">
              <a href={whatsappLink()} target="_blank" rel="noreferrer" className="btn bg-paper text-ink">WhatsApp us</a>
              <Link href="/contact" className="btn border border-paper">Contact</Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
