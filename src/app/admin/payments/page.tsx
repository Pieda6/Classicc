import Link from "next/link";
import { BellRing, CircleAlert } from "lucide-react";
import { prisma } from "@/lib/db";
import { formatMoney } from "@/lib/money";
import { formatDateTime } from "@/lib/utils";
import { getSetting, setSetting } from "@/lib/settings";
import { emailConfigured, paymentAlertRecipients } from "@/lib/email";
import { paystackConfigured } from "@/lib/paystack";
import { PageHeader, Pagination, Panel, Table } from "@/components/admin/ui";
import { StatusBadge } from "@/components/store/order-details";
import { AutoRefresh } from "./auto-refresh";

export const metadata = { title: "Payments" };
export const dynamic = "force-dynamic";

const PER_PAGE = 25;

export default async function AdminPayments({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const page = Math.max(1, Number((await searchParams).page) || 1);
  const where = { paymentStatus: "PAID" };
  const [orders, total, sum, seenRaw] = await Promise.all([
    prisma.order.findMany({
      where,
      include: { items: { select: { name: true, size: true, color: true, quantity: true } } },
      orderBy: [{ paidAt: "desc" }, { createdAt: "desc" }],
      skip: (page - 1) * PER_PAGE,
      take: PER_PAGE,
    }),
    prisma.order.count({ where }),
    prisma.order.aggregate({ where, _sum: { total: true } }),
    getSetting("paymentsSeenAt"),
  ]);

  // Everything paid after the last visit is marked "New" on this view, then counts as seen.
  const seenAt = seenRaw ? new Date(seenRaw) : null;
  const isNew = (paidAt: Date | null) => Boolean(paidAt && (!seenAt || paidAt > seenAt));
  const newest = orders[0]?.paidAt;
  if (page === 1 && newest && isNew(newest)) await setSetting("paymentsSeenAt", newest.toISOString());

  const recipients = paymentAlertRecipients();

  return (
    <>
      <AutoRefresh />
      <PageHeader title="Payments" subtitle={`${total} paid orders · ${formatMoney(sum._sum.total ?? 0)} received`} />

      <div className="grid gap-3 md:grid-cols-2 mb-6">
        <Status ok={paystackConfigured()} okText="Paystack is connected." badText="Paystack keys are not set yet, so customers can't pay. Add them in Vercel → Settings → Environment Variables." />
        <Status
          ok={emailConfigured()}
          okText={`Email alerts go to ${recipients.join(", ")}.`}
          badText="Email alerts are not set up yet. Payments still appear here."
        />
      </div>

      <Panel>
        <p className="text-sm text-muted mb-4 flex items-center gap-2">
          <BellRing size={16} strokeWidth={1.7} /> Only payments Paystack has confirmed appear here. A customer who opens checkout but doesn&apos;t pay is not listed. This page checks for new payments every 30 seconds.
        </p>
        <Table>
          <thead><tr><th>Paid</th><th>Order</th><th>Customer</th><th>Items</th><th>Deliver to</th><th>Amount</th><th>Status</th></tr></thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id} className={isNew(o.paidAt) ? "bg-clay/10" : "hover:bg-bg/60"}>
                <td className="whitespace-nowrap">
                  {isNew(o.paidAt) && <span className="inline-block mr-2 rounded-full bg-clay text-paper text-[0.65rem] font-semibold tracking-wider uppercase px-2 py-0.5">New</span>}
                  <span className="text-muted">{o.paidAt ? formatDateTime(o.paidAt) : "—"}</span>
                  {o.paymentChannel && <p className="text-xs text-muted capitalize">{o.paymentChannel.replace(/_/g, " ")}</p>}
                </td>
                <td><Link href={`/admin/orders/${o.id}`} className="font-medium hover:underline">{o.orderNumber}</Link></td>
                <td><p>{o.fullName}</p><p className="text-xs text-muted">{o.phone}</p></td>
                <td className="text-sm">
                  {o.items.map((i, n) => <p key={n}>{i.name} <span className="text-muted">({i.color}, {i.size}) × {i.quantity}</span></p>)}
                </td>
                <td className="text-muted">{o.city}, {o.state}</td>
                <td className="font-medium whitespace-nowrap">{formatMoney(o.total)}</td>
                <td><StatusBadge status={o.status} /></td>
              </tr>
            ))}
            {orders.length === 0 && <tr><td colSpan={7} className="text-center text-muted !py-10">No payments yet. They will appear here as soon as Paystack confirms them.</td></tr>}
          </tbody>
        </Table>
        <Pagination page={page} pages={Math.ceil(total / PER_PAGE)} href={(p) => `/admin/payments?page=${p}`} />
      </Panel>
    </>
  );
}

function Status({ ok, okText, badText }: { ok: boolean; okText: string; badText: string }) {
  return (
    <div className={`rounded-2xl border px-4 py-3 text-sm flex gap-2 items-start ${ok ? "border-success/30 bg-success/5" : "border-clay/40 bg-clay/5"}`}>
      {ok ? <BellRing size={16} className="mt-0.5 shrink-0 text-success" /> : <CircleAlert size={16} className="mt-0.5 shrink-0 text-clay" />}
      <span>{ok ? okText : badText}</span>
    </div>
  );
}
