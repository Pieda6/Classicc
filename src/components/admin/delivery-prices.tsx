"use client";

import { useActionState, useRef, useState } from "react";
import { saveDeliveryPrices, type AdminState } from "@/app/admin/actions";
import { FormMessage, SubmitButton } from "@/components/store/form-bits";

type Row = { id: string; name: string; fee: string; eta: string; active: boolean };

/** Every delivery location on one screen: fee, delivery time and shown/hidden, saved together. */
export function DeliveryPriceList({ zones }: { zones: Row[] }) {
  const [state, action] = useActionState<AdminState, FormData>(saveDeliveryPrices, undefined);
  const [fees, setFees] = useState<Record<string, string>>(() => Object.fromEntries(zones.map((z) => [z.id, z.fee])));
  const [etas, setEtas] = useState<Record<string, string>>(() => Object.fromEntries(zones.map((z) => [z.id, z.eta])));
  const [shown, setShown] = useState<Record<string, boolean>>(() => Object.fromEntries(zones.map((z) => [z.id, z.active])));
  const [filter, setFilter] = useState("");
  const allFee = useRef<HTMLInputElement>(null);
  const allEta = useRef<HTMLInputElement>(null);
  const changed = zones.some((z) => fees[z.id] !== z.fee || etas[z.id] !== z.eta || shown[z.id] !== z.active);
  const q = filter.trim().toLowerCase();

  const applyToAll = () => {
    const fee = allFee.current?.value.trim() ?? "";
    const eta = allEta.current?.value.trim() ?? "";
    if (fee) setFees(Object.fromEntries(zones.map((z) => [z.id, fee])));
    if (eta) setEtas(Object.fromEntries(zones.map((z) => [z.id, eta])));
  };

  return (
    <form action={action} className="space-y-4">
      <div className="rounded-2xl bg-bg p-4">
        <p className="text-sm font-medium">Same price everywhere?</p>
        <p className="text-xs text-muted mt-0.5">Fill in either box and tap &quot;Apply to all&quot;, then change any state that should differ, and save.</p>
        <div className="mt-3 grid grid-cols-[1fr_1.3fr] sm:grid-cols-[160px_220px_auto] gap-2 items-end">
          <div><label className="label !text-xs" htmlFor="all-fee">Fee (₦)</label><input id="all-fee" ref={allFee} inputMode="decimal" className="field !py-2" placeholder="e.g. 3000" /></div>
          <div><label className="label !text-xs" htmlFor="all-eta">Delivery time</label><input id="all-eta" ref={allEta} className="field !py-2" placeholder="e.g. 2–4 business days" /></div>
          <button type="button" onClick={applyToAll} className="btn btn-light !py-2.5 col-span-2 sm:col-span-1">Apply to all</button>
        </div>
      </div>

      <input type="search" value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Find a state…" className="field !py-2" aria-label="Find a state" />

      <ul className="divide-y divide-line border-y border-line">
        {zones.map((z) => (
          <li key={z.id} className={`py-3 grid grid-cols-[1fr_110px] sm:grid-cols-[1fr_130px_200px_90px] gap-x-3 gap-y-2 items-center ${q && !z.name.toLowerCase().includes(q) ? "hidden" : ""} ${shown[z.id] ? "" : "opacity-55"}`}>
            <input type="hidden" name="id" value={z.id} />
            <span className="text-sm font-medium min-w-0 truncate">{z.name}</span>
            <label className="flex items-center gap-1.5">
              <span className="text-sm text-muted">₦</span>
              <input name={`fee_${z.id}`} value={fees[z.id]} onChange={(e) => setFees({ ...fees, [z.id]: e.target.value })} inputMode="decimal" required className="field !py-2 !px-2.5" aria-label={`${z.name} delivery fee in naira`} />
            </label>
            <input name={`eta_${z.id}`} value={etas[z.id]} onChange={(e) => setEtas({ ...etas, [z.id]: e.target.value })} required className="field !py-2 !px-2.5 col-span-1" aria-label={`${z.name} delivery time`} />
            <label className="flex items-center justify-end gap-2 text-xs text-muted">
              <input type="checkbox" name={`active_${z.id}`} checked={shown[z.id]} onChange={(e) => setShown({ ...shown, [z.id]: e.target.checked })} className="accent-ink size-4" />
              Shown
            </label>
          </li>
        ))}
      </ul>

      <div className="sticky bottom-0 -mx-5 md:-mx-6 px-5 md:px-6 py-3 bg-paper border-t border-line flex flex-wrap items-center gap-3">
        <SubmitButton pendingText="Saving…">Save all prices</SubmitButton>
        <span className="text-xs text-muted">{changed ? "You have unsaved changes." : "Fee 0 means free delivery. Untick \u201cShown\u201d to hide a state at checkout."}</span>
        {state && <div className="w-full"><FormMessage state={state} /></div>}
      </div>
    </form>
  );
}
