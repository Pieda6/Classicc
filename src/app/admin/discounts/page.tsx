import { prisma } from "@/lib/db";
import { formatMoney, toMajor } from "@/lib/money";
import { PageHeader, Panel, Table } from "@/components/admin/ui";
import { DiscountForm } from "@/components/admin/more-forms";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { deleteDiscount } from "../actions";

export const metadata = { title: "Discount codes" };
export const dynamic = "force-dynamic";

const day = (d: Date | null) => (d ? d.toISOString().slice(0, 10) : "");

export default async function Discounts({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  const { edit } = await searchParams;
  const codes = await prisma.discountCode.findMany({ orderBy: { createdAt: "desc" } });
  const editing = codes.find((c) => c.id === edit && c.type !== "PAY_TOTAL");
  const now = new Date();
  const status = (c: (typeof codes)[number]) =>
    !c.active ? "Off" : c.endsAt && c.endsAt < now ? "Expired" : c.startsAt && c.startsAt > now ? "Scheduled" : c.maxUses !== null && c.uses >= c.maxUses ? "Used up" : "Live";

  return (
    <>
      <PageHeader title="Discount codes" subtitle="Codes customers can enter at checkout — percent or amount off, with optional limits and dates." />
      <div className="grid xl:grid-cols-[1fr_380px] gap-4 items-start">
        <Panel>
          <Table>
            <thead><tr><th>Code</th><th>Discount</th><th>Minimum</th><th>Used</th><th>Dates</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {codes.map((c) => (
                <tr key={c.id}>
                  <td className="font-medium tracking-[0.1em]">{c.code}</td>
                  <td>{c.type === "PERCENT" ? `${c.value}%` : c.type === "PAY_TOTAL" ? `Pays only ${formatMoney(c.value)}${c.onlyState ? ` (${c.onlyState} only)` : ""}` : formatMoney(c.value)}</td>
                  <td>{c.minSubtotal ? formatMoney(c.minSubtotal) : "—"}</td>
                  <td>{c.uses}{c.maxUses !== null ? ` / ${c.maxUses}` : ""}</td>
                  <td className="text-muted text-xs whitespace-nowrap">{c.startsAt || c.endsAt ? `${day(c.startsAt) || "now"} → ${day(c.endsAt) || "no end"}` : "Always"}</td>
                  <td>{status(c)}</td>
                  <td className="text-right whitespace-nowrap">
                    {c.type !== "PAY_TOTAL" && <a href={`/admin/discounts?edit=${c.id}`} className="link-underline !text-[0.7rem] mr-4">Edit</a>}
                    <form action={deleteDiscount} className="inline">
                      <input type="hidden" name="id" value={c.id} />
                      <ConfirmButton message={`Delete ${c.code}?`} className="link-underline !text-[0.7rem] text-danger">Delete</ConfirmButton>
                    </form>
                  </td>
                </tr>
              ))}
              {codes.length === 0 && <tr><td colSpan={7} className="text-center text-muted py-10">No codes yet. Create your first one on the right.</td></tr>}
            </tbody>
          </Table>
        </Panel>
        <Panel title={editing ? `Edit ${editing.code}` : "New code"}>
          <DiscountForm
            key={editing?.id ?? "new"}
            onDoneHref="/admin/discounts"
            discount={
              editing
                ? {
                    id: editing.id,
                    code: editing.code,
                    type: editing.type,
                    value: editing.type === "PERCENT" ? String(editing.value) : toMajor(editing.value),
                    minSubtotal: editing.minSubtotal ? toMajor(editing.minSubtotal) : "",
                    maxUses: editing.maxUses === null ? "" : String(editing.maxUses),
                    startsAt: day(editing.startsAt),
                    endsAt: day(editing.endsAt),
                    active: editing.active,
                  }
                : undefined
            }
          />
        </Panel>
      </div>
    </>
  );
}
