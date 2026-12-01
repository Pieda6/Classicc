import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { formatMoney } from "@/lib/money";
import { getFreeDeliveryThreshold } from "@/lib/settings";
import { site, whatsappLink } from "@/lib/site";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

const POLICIES = {
  privacy: "Privacy policy",
  cookies: "Cookie policy",
  terms: "Terms & conditions",
  delivery: "Delivery information",
  returns: "Returns & exchanges",
} as const;
type Slug = keyof typeof POLICIES;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  return { title: POLICIES[slug as Slug] ?? "Policies" };
}

export default async function PolicyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!(slug in POLICIES)) notFound();

  return (
    <div className="container-x pt-10 md:pt-16">
      <p className="eyebrow text-muted">Policies</p>
      <h1 className="mt-4 font-display text-4xl md:text-6xl font-semibold tracking-tight">{POLICIES[slug as Slug]}</h1>
      <div className="mt-10 grid lg:grid-cols-[230px_1fr] gap-6 items-start">
        <nav className="flex lg:flex-col gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 lg:mx-0 lg:px-0 lg:sticky lg:top-28">
          {(Object.keys(POLICIES) as Slug[]).map((s) => (
            <Link key={s} href={`/policies/${s}`} className={cn("chip lg:!py-3 lg:!px-5")} data-active={s === slug}>
              {POLICIES[s]}
            </Link>
          ))}
        </nav>
        <article className="card p-6 md:p-12 prose-classicc max-w-none">
          {slug === "delivery" && <Delivery />}
          {slug === "returns" && <Returns />}
          {slug === "privacy" && <Privacy />}
          {slug === "terms" && <Terms />}
          {slug === "cookies" && <Cookies />}
          <p className="mt-10 text-xs">Last updated: 1 December 2026. Questions? Email <a href={`mailto:${site.email}`}>{site.email}</a> or <a href={whatsappLink()}>chat on WhatsApp</a>.</p>
        </article>
      </div>
    </div>
  );
}

async function Delivery() {
  const [zones, free] = await Promise.all([
    prisma.deliveryZone.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" } }),
    getFreeDeliveryThreshold(),
  ]);
  return (
    <>
      <p>We deliver across Nigeria with trusted courier partners. Orders placed before 12pm (Mon–Fri) are dispatched the same day; later orders ship the next business day.</p>
      <h2>Delivery locations & fees</h2>
      <div className="not-prose overflow-x-auto mt-4">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left border-b border-line">
              <th className="py-3 pr-4 font-semibold">State</th>
              <th className="py-3 pr-4 font-semibold">Estimated time</th>
              <th className="py-3 pr-4 font-semibold text-right">Fee</th>
              <th className="py-3 font-semibold text-right">Free delivery</th>
            </tr>
          </thead>
          <tbody>
            {zones.map((z) => (
              <tr key={z.id} className="border-b border-line/60">
                <td className="py-3 pr-4">{z.name}</td>
                <td className="py-3 pr-4 text-muted">{z.eta}</td>
                <td className="py-3 pr-4 text-right">{z.fee === 0 || z.freeOver === 0 ? "Free" : formatMoney(z.fee)}</td>
                <td className="py-3 text-right text-muted">
                  {z.fee === 0 || z.freeOver === 0 ? "Always" : (z.freeOver ?? free) > 0 ? `Over ${formatMoney(z.freeOver ?? free)}` : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-4">Choose your state at checkout to see your exact fee and delivery time before you pay. Free delivery is worked out automatically from your order total after any discount.</p>
      <h2>Tracking your order</h2>
      <p>You&apos;ll receive an email when your order is confirmed and again when it ships. You can follow its status at any time from <Link href="/account">My Account</Link>, or on the <Link href="/track">order tracking page</Link> with your order number and email.</p>
      <h2>Failed deliveries</h2>
      <p>Our courier will call before delivery. If a delivery fails twice, the parcel returns to our studio and we&apos;ll contact you to rearrange; a second delivery fee may apply.</p>
    </>
  );
}

function Returns() {
  return (
    <>
      <p>We want you to love what you ordered. If something isn&apos;t right, you can return it within <strong>7 days of delivery</strong>.</p>
      <h2>Eligibility</h2>
      <ul>
        <li>Items must be unworn, unwashed and in their original condition with tags attached.</li>
        <li>Underwear, socks, and items marked final sale cannot be returned for hygiene reasons.</li>
        <li>Proof of purchase (your order number) is required.</li>
      </ul>
      <h2>How to return</h2>
      <ul>
        <li>Contact us via WhatsApp or email with your order number and the item(s) you&apos;d like to return.</li>
        <li>We&apos;ll arrange a pickup (Lagos) or share our studio address for drop-off or courier.</li>
        <li>Once received and inspected, we&apos;ll confirm your refund or exchange within 3 business days.</li>
      </ul>
      <h2>Refunds</h2>
      <p>Approved refunds are issued to your original payment method via Paystack and usually reflect within 5–10 business days depending on your bank. Original delivery fees are non-refundable unless the item was faulty or we sent the wrong item.</p>
      <h2>Exchanges</h2>
      <p>Need a different size? We&apos;ll happily exchange subject to availability — we cover the delivery cost of the replacement for your first exchange.</p>
      <h2>Faulty items</h2>
      <p>If your item arrives damaged or faulty, let us know within 48 hours with photos and we&apos;ll replace or refund it in full, including delivery.</p>
    </>
  );
}

function Privacy() {
  return (
    <>
      <p className="!text-ink !text-base">
        <strong>The short version: your information stays with {site.name}. We do not sell, rent, trade or share your personal information with anyone — not
        with advertisers, not with data brokers, not with other brands.</strong>
      </p>
      <p>This policy explains what we collect when you use our website, why, and the rights you have over it. It is written to meet the Nigeria Data Protection Act 2023 (NDPA) and the regulations of the Nigeria Data Protection Commission.</p>

      <h2>1. What we collect</h2>
      <ul>
        <li><strong>Your account:</strong> name, email address, phone number (optional) and password. Passwords are stored as a one-way hash — nobody at {site.name}, including our team, can read them.</li>
        <li><strong>Your orders:</strong> delivery address, the items you buy, discount codes used and your order history.</li>
        <li><strong>Messages you send us</strong> through the contact form, email or WhatsApp.</li>
        <li><strong>Newsletter:</strong> your email address, only if you choose to subscribe.</li>
        <li><strong>Essential technical data</strong> such as your IP address, used briefly to protect the site against abuse (for example, too many login attempts).</li>
      </ul>
      <p>We do <strong>not</strong> collect or store your card number, PIN or bank details. We do not use advertising trackers, analytics that follow you across the web, or social media pixels.</p>

      <h2>2. Why we use it</h2>
      <ul>
        <li>To create and secure your account.</li>
        <li>To take payment, prepare, deliver and support your orders.</li>
        <li>To answer your questions and handle returns.</li>
        <li>To send newsletters — only if you opted in. Every email has an unsubscribe link.</li>
        <li>To keep the website safe and working properly.</li>
      </ul>
      <p>We never use your information for profiling, automated decisions about you, or anything you wouldn&apos;t reasonably expect.</p>

      <h2>3. We do not share your information</h2>
      <p>We do not sell, rent, trade, publish or give away your personal information. It is never shared with third parties for marketing or any other purpose of theirs.</p>
      <p>The only time any detail leaves {site.name} is the minimum needed to complete something you asked us to do:</p>
      <ul>
        <li><strong>Payment</strong> happens on Paystack&apos;s secure page. You give your card or bank details directly to Paystack; we only receive confirmation that you paid.</li>
        <li><strong>Delivery:</strong> the courier carrying your parcel receives your name, phone number and delivery address — nothing else — so they can reach you.</li>
        <li><strong>The law:</strong> if a Nigerian court or regulator lawfully requires it, we will disclose only what is legally required.</li>
      </ul>

      <h2>4. How we protect it</h2>
      <ul>
        <li>All traffic to our website is encrypted (HTTPS).</li>
        <li>Passwords are hashed; sessions are signed and expire.</li>
        <li>Only authorised {site.name} staff can open the admin area, and only to run your orders.</li>
        <li>If a breach affecting your data ever occurred, we would notify you and the Nigeria Data Protection Commission as the law requires.</li>
      </ul>

      <h2>5. How long we keep it</h2>
      <ul>
        <li>Account details: until you delete your account.</li>
        <li>Order records: up to 6 years, as Nigerian tax and accounting rules require.</li>
        <li>Contact messages: up to 2 years, then deleted.</li>
        <li>Newsletter: until you unsubscribe.</li>
      </ul>

      <h2>6. Your rights</h2>
      <p>Under the NDPA you can, at any time and free of charge:</p>
      <ul>
        <li>see the personal information we hold about you;</li>
        <li>correct it (most of it you can edit yourself in <Link href="/account/profile">My Account</Link>);</li>
        <li>ask us to delete your account and data;</li>
        <li>take back your consent to newsletters;</li>
        <li>receive a copy of your data;</li>
        <li>complain to the Nigeria Data Protection Commission if you feel we have not handled your data properly.</li>
      </ul>
      <p>To use any of these rights, email <a href={`mailto:${site.email}`}>{site.email}</a>. We reply within 7 days and complete requests within 30 days.</p>

      <h2>7. Children</h2>
      <p>Our store is for adults. We do not knowingly collect information from anyone under 18.</p>

      <h2>8. Changes</h2>
      <p>If we change this policy we will update the date below and, for significant changes, tell account holders by email before the change takes effect.</p>
    </>
  );
}

function Cookies() {
  return (
    <>
      <p>{site.name} uses as few cookies as possible, and none for advertising or tracking.</p>
      <h2>What we use</h2>
      <div className="not-prose overflow-x-auto mt-4">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left border-b border-line"><th className="py-3 pr-4 font-semibold">Name</th><th className="py-3 pr-4 font-semibold">Type</th><th className="py-3 font-semibold">Why</th></tr>
          </thead>
          <tbody className="text-muted">
            <tr className="border-b border-line/60"><td className="py-3 pr-4 text-ink">classicc_session</td><td className="py-3 pr-4">Cookie · 30 days</td><td className="py-3">Keeps you logged in. Essential.</td></tr>
            <tr className="border-b border-line/60"><td className="py-3 pr-4 text-ink">Bag & wishlist</td><td className="py-3 pr-4">Your device&apos;s storage</td><td className="py-3">Remembers what you added. Never sent to anyone.</td></tr>
            <tr className="border-b border-line/60"><td className="py-3 pr-4 text-ink">Shop / Admire mode</td><td className="py-3 pr-4">Your device&apos;s storage</td><td className="py-3">Remembers how you like to browse.</td></tr>
          </tbody>
        </table>
      </div>
      <h2>No tracking</h2>
      <p>We do not use advertising cookies, social media pixels or cross-site analytics. Because we only use what is strictly necessary for the site to work, we don&apos;t need to ask for cookie consent.</p>
      <h2>Your choice</h2>
      <p>You can clear cookies and site data from your browser settings at any time. If you block the session cookie you won&apos;t be able to log in.</p>
    </>
  );
}

function Terms() {
  return (
    <>
      <p>By using this website and placing an order with {site.name}, you agree to these terms.</p>
      <h2>Orders</h2>
      <p>Your order is an offer to buy. A contract is formed once payment is confirmed and we send your order confirmation. We may cancel and refund an order if an item becomes unavailable or a pricing error occurs.</p>
      <h2>Prices & payment</h2>
      <p>All prices are shown in Nigerian Naira (₦) and include applicable taxes. Delivery fees are shown at checkout. Payments are processed securely by Paystack.</p>
      <h2>Product information</h2>
      <p>We make every effort to display colours and details accurately, but slight variations may occur depending on your screen.</p>
      <h2>Accounts</h2>
      <p>You need a free account to browse and shop. You must be 18 or older, give accurate details, and keep your password confidential. Let us know immediately if you suspect unauthorised use of your account. We may suspend accounts used for fraud or abuse.</p>
      <h2>Discount codes</h2>
      <p>Codes have the conditions shown when they are issued (minimum spend, dates, number of uses). One code per order. Codes have no cash value and cannot be applied after an order is paid.</p>
      <h2>Delivery</h2>
      <p>Delivery fees and times depend on your state and are shown before you pay. Times are estimates; see our <Link href="/policies/delivery">delivery information</Link>.</p>
      <h2>Intellectual property</h2>
      <p>All content on this site, including the {site.name} name, logo, images and text, belongs to {site.name} and may not be used without permission.</p>
      <h2>Liability</h2>
      <p>To the extent permitted by law, our liability for any order is limited to the amount paid for that order.</p>
      <h2>Governing law</h2>
      <p>These terms are governed by the laws of the Federal Republic of Nigeria.</p>
    </>
  );
}
