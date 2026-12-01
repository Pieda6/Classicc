import Link from "next/link";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { prisma } from "@/lib/db";
import { formatMoney } from "@/lib/money";
import { rateLimit } from "@/lib/rate-limit";
import { formatDateTime } from "@/lib/utils";
import { PageIntro } from "@/components/store/page-intro";
import { OrderTimeline, StatusBadge } from "@/components/store/order-details";

export const metadata: Metadata = { title: "Track an order" };
export const dynamic = "force-dynamic";

export default async function TrackPage({ searchParams }: { searchParams: Promise<{ order?: string; email?: string }> }) {
  const { order: rawOrder = "", email: rawEmail = "" } = await searchParams;
  const orderNumber = rawOrder.trim().toUpperCase();
  const email = rawEmail.trim().toLowerCase();
  let result: Awaited<ReturnType<typeof find>> | "none" | "limited" | null = null;

  if (orderNumber && email) {
    const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    result = rateLimit(`track:${ip}`, 15) ? ((await find(orderNumber, email)) ?? "none") : "limited";
  }

  return (
    <>
      <PageIntro eyebrow="Help" title="Track an order." intro="Enter the order number from your confirmation email and the email you ordered with." />
      <div className="container-x mt-12 grid lg:grid-cols-[420px_1fr] gap-10 items-start">
        <form className="border border-line p-7 space-y-4" method="get">
          <div><label htmlFor="order" className="label">Order number</label><input id="order" name="order" defaultValue={rawOrder} required placeholder="CLS-…" className="field uppercase" /></div>
          <div><label htmlFor="email" className="label">Email</label><input id="email" name="email" type="email" defaultValue={rawEmail} required className="field" /></div>
          <button className="btn btn-dark w-full !py-4">Track</button>
          <p className="text-xs text-muted">Have an account? <Link href="/account" className="underline">See all your orders</Link>.</p>
        </form>
        <div>
          {result === "none" && <p className="border border-line p-7 text-sm">We couldn&apos;t find an order with those details. Check the number in your confirmation email, or <Link href="/contact" className="underline">contact us</Link>.</p>}
          {result === "limited" && <p className="border border-line p-7 text-sm">Too many lookups. Please wait a few minutes and try again.</p>}
          {result && typeof result === "object" && (
            <div className="border border-line p-7 md:p-10">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="eyebrow text-muted">Order</p>
                  <p className="font-display text-3xl font-semibold">{result.orderNumber}</p>
                  <p className="text-xs text-muted mt-1">Placed {formatDateTime(result.createdAt)} · to {result.city}, {result.state}</p>
                </div>
                <StatusBadge status={result.paymentStatus === "PAID" ? result.status : result.paymentStatus} />
              </div>
              <div className="mt-8"><OrderTimeline status={result.status} paymentStatus={result.paymentStatus} /></div>
              <ul className="mt-8 divide-y divide-line border-t border-line">
                {result.items.map((i) => (
                  <li key={i.id} className="py-4 flex gap-4 items-center">
                    <div className="w-14 aspect-[4/5] bg-stone overflow-hidden shrink-0">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      {i.image && <img src={i.image} alt="" className="size-full object-cover" />}
                    </div>
                    <div className="flex-1 text-sm"><p className="font-medium">{i.name}</p><p className="text-muted text-xs">{i.color} · {i.size} · ×{i.quantity}</p></div>
                    <p className="text-sm">{formatMoney(i.unitPrice * i.quantity)}</p>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-right font-display text-2xl font-semibold">Total {formatMoney(result.total)}</p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

function find(orderNumber: string, email: string) {
  return prisma.order.findFirst({ where: { orderNumber, email: { equals: email, mode: "insensitive" } }, include: { items: true } });
}
