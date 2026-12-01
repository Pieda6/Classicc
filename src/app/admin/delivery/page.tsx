import { prisma } from "@/lib/db";
import { formatMoney, toMajor } from "@/lib/money";
import { getFreeDeliveryThreshold } from "@/lib/settings";
import { PageHeader, Panel } from "@/components/admin/ui";
import { FreeDeliveryForm, ZoneForm } from "@/components/admin/forms";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { deleteZone } from "../actions";

export const metadata = { title: "Delivery" };
export const dynamic = "force-dynamic";

export default async function Delivery() {
  const [zones, threshold] = await Promise.all([prisma.deliveryZone.findMany({ orderBy: [{ active: "desc" }, { sortOrder: "asc" }] }), getFreeDeliveryThreshold()]);
  return (
    <>
      <PageHeader title="Delivery" subtitle="Every state customers can choose at checkout — its fee, delivery time and free-delivery rule." />
      <div className="grid gap-4 items-start">
        <Panel title={`Delivery by state (${zones.filter((z) => z.active).length} active)`}>
          <div className="space-y-3">
            {zones.map((z) => (
              <div key={z.id} className={`rounded-2xl border border-line p-4 ${z.active ? "" : "opacity-60"}`}>
                <ZoneForm zone={{ id: z.id, name: z.name, state: z.state ?? "", fee: toMajor(z.fee), freeOver: z.freeOver === null ? "" : toMajor(z.freeOver), eta: z.eta, active: z.active, sortOrder: z.sortOrder }} />
                <div className="mt-2 flex justify-between items-center text-xs text-muted">
                  <span>
                    {z.fee === 0 || z.freeOver === 0 ? "Always free" : formatMoney(z.fee)} ·{" "}
                    {z.freeOver === null ? (threshold ? `free over ${formatMoney(threshold)} (store rule)` : "no free delivery") : z.freeOver > 0 ? `free over ${formatMoney(z.freeOver)}` : ""}{" "}
                    · {z.active ? "shown at checkout" : "hidden"}
                  </span>
                  <form action={deleteZone}>
                    <input type="hidden" name="id" value={z.id} />
                    <ConfirmButton message={`Delete "${z.name}"?`} className="text-danger underline">Delete</ConfirmButton>
                  </form>
                </div>
              </div>
            ))}
            <div className="rounded-2xl bg-bg p-4">
              <p className="text-sm font-medium mb-3">Add a location</p>
              <ZoneForm />
            </div>
          </div>
        </Panel>
        <Panel title="Free delivery">
          <FreeDeliveryForm threshold={threshold ? toMajor(threshold) : "0"} />
        </Panel>
      </div>
    </>
  );
}
