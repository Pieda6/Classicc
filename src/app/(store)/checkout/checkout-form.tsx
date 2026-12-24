"use client";

import Link from "next/link";
import { useMemo, useRef, useState, useTransition } from "react";
import { Check, ChevronDown, Lock, Search, ShieldCheck, Tag, X } from "lucide-react";
import { useCart } from "@/components/store/cart-context";
import { formatMoney } from "@/lib/money";
import { amountToFreeDelivery, orderTotals, zoneDeliveryFee } from "@/lib/pricing";
import { cn } from "@/lib/utils";
import { placeOrder, previewDiscount } from "./actions";

type Zone = { id: string; name: string; state: string; fee: number; freeOver: number | null; eta: string };
type Address = { id: string; label: string; fullName: string; phone: string; line1: string; line2: string; city: string; state: string; zoneId: string };

export function CheckoutForm({
  user,
  zones,
  addresses,
  freeThreshold,
  paymentMode,
}: {
  user: { email: string; name: string; phone: string | null } | null;
  zones: Zone[];
  addresses: Address[];
  freeThreshold: number;
  paymentMode: "live" | "test" | "off";
}) {
  const { lines, ready, subtotal } = useCart();
  const initial = addresses[0];
  const [form, setForm] = useState({
    email: user?.email ?? "",
    fullName: initial?.fullName ?? user?.name ?? "",
    phone: initial?.phone ?? user?.phone ?? "",
    line1: initial?.line1 ?? "",
    line2: initial?.line2 ?? "",
    city: initial?.city ?? "",
    state: initial?.state ?? "",
    zoneId: initial?.zoneId && zones.some((z) => z.id === initial.zoneId) ? initial.zoneId : "",
    notes: "",
  });
  const [saveAddress, setSaveAddress] = useState(addresses.length === 0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const [codeInput, setCodeInput] = useState("");
  const [discount, setDiscount] = useState<{ code: string; amount: number; label: string; type: string; value: number } | null>(null);
  const [codeError, setCodeError] = useState<string | null>(null);
  const [checkingCode, startCodeCheck] = useTransition();

  const zone = zones.find((z) => z.id === form.zoneId);
  const payTotal = discount?.type === "PAY_TOTAL";
  const totals = zone ? orderTotals(subtotal, zone, freeThreshold, discount) : null;
  const discountValue = totals ? totals.discount : discount ? Math.min(discount.amount, subtotal) : 0;
  const afterDiscount = payTotal ? subtotal : subtotal - discountValue;
  const deliveryFee = totals ? totals.deliveryFee : 0;
  const toFree = zone && !payTotal ? amountToFreeDelivery(afterDiscount, zone, freeThreshold) : null;
  const total = totals ? totals.total : subtotal - discountValue;

  function applyCode() {
    setCodeError(null);
    startCodeCheck(async () => {
      const res = await previewDiscount(codeInput, lines.map((l) => ({ variantId: l.variantId, quantity: l.quantity })), zone ? zone.state || zone.name : undefined);
      if (res.ok) {
        setDiscount({ code: res.code, amount: res.amount, label: res.label, type: res.type, value: res.value });
        setCodeInput("");
      } else setCodeError(res.error);
    });
  }

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  function applyAddress(a: Address) {
    setForm((f) => ({ ...f, fullName: a.fullName, phone: a.phone, line1: a.line1, line2: a.line2, city: a.city, state: a.state, zoneId: zones.some((z) => z.id === a.zoneId) ? a.zoneId : f.zoneId }));
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setErrors({});
    startTransition(async () => {
      const res = await placeOrder({
        ...form,
        discountCode: discount?.code ?? "",
        saveAddress: Boolean(user) && saveAddress,
        items: lines.map((l) => ({ variantId: l.variantId, quantity: l.quantity })),
      });
      if (res.ok) {
        window.location.href = res.redirectUrl;
      } else {
        setError(res.error);
        setErrors(res.fieldErrors ?? {});
      }
    });
  }

  if (ready && lines.length === 0) {
    return (
      <div className="container-x pt-10">
        <div className="card p-12 text-center max-w-xl mx-auto">
          <p className="font-display text-2xl font-semibold">Your cart is empty</p>
          <p className="text-muted mt-2">Add something you love before checking out.</p>
          <Link href="/shop" className="btn btn-dark mt-6">Go to shop</Link>
        </div>
      </div>
    );
  }

  const field = (k: keyof typeof form, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div className={props.className}>
      <label htmlFor={k} className="label">{label}</label>
      <input id={k} name={k} value={form[k]} onChange={set(k)} {...props} className={cn("field", errors[k] && "!border-danger")} aria-invalid={Boolean(errors[k])} />
      {errors[k] && <p className="text-xs text-danger mt-1">{errors[k]}</p>}
    </div>
  );

  return (
    <div className="container-x pt-6 md:pt-10">
      <h1 className="font-display text-4xl md:text-5xl font-semibold">Checkout</h1>
      {!user && (
        <p className="mt-3 text-sm text-muted">
          Have an account? <Link href="/account/login?next=/checkout" className="text-ink underline">Log in</Link> for faster checkout and order tracking.
        </p>
      )}

      <form onSubmit={submit} className="mt-8 grid lg:grid-cols-[1fr_400px] gap-6 items-start" noValidate>
        <div className="space-y-4">
          <section className="card p-6 md:p-8">
            <h2 className="font-display text-xl font-semibold">1. Contact</h2>
            <div className="mt-5 grid sm:grid-cols-2 gap-4">
              {field("email", "Email address", { type: "email", autoComplete: "email", required: true, className: "sm:col-span-2" })}
              {field("fullName", "Full name", { autoComplete: "name", required: true })}
              {field("phone", "Phone number", { type: "tel", autoComplete: "tel", required: true })}
            </div>
          </section>

          <section className="card p-6 md:p-8">
            <h2 className="font-display text-xl font-semibold">2. Delivery</h2>
            {addresses.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2">
                {addresses.map((a) => (
                  <button type="button" key={a.id} onClick={() => applyAddress(a)} className="chip text-left">
                    {a.label}: {a.line1}, {a.city}
                  </button>
                ))}
              </div>
            )}
            <div className="mt-5">
              <label className="label" id="state-label">State</label>
              <StatePicker
                zones={zones}
                value={form.zoneId}
                amount={afterDiscount}
                freeThreshold={freeThreshold}
                error={errors.zoneId || errors.state}
                onChange={(z) => setForm((f) => ({ ...f, zoneId: z.id, state: z.state || z.name }))}
              />
              {zone && (
                <div className="mt-3 border border-ink/15 bg-bg px-4 py-3 text-[0.82rem] leading-relaxed">
                  <p>
                    <strong className="font-medium">{zone.name}</strong> — {deliveryFee === 0 ? "free delivery" : formatMoney(deliveryFee)}, {zone.eta.toLowerCase()}.
                  </p>
                  {toFree !== null && toFree > 0 && (
                    <>
                      <p className="text-muted">Add <strong className="text-ink font-medium">{formatMoney(toFree)}</strong> more for free delivery to {zone.state || zone.name}.</p>
                      <div className="mt-2 h-[3px] bg-ink/10"><div className="h-full bg-clay transition-all" style={{ width: `${Math.min(100, (afterDiscount / (afterDiscount + toFree)) * 100)}%` }} /></div>
                    </>
                  )}
                  {toFree === 0 && <p className="text-clay-dark font-medium">You&apos;ve unlocked free delivery.</p>}
                </div>
              )}
            </div>
            <div className="mt-5 grid sm:grid-cols-2 gap-4">
              {field("city", "City / Town", { autoComplete: "address-level2", required: true })}
              {field("line1", "Street address", { autoComplete: "address-line1", required: true })}
              {field("line2", "Apartment, landmark (optional)", { autoComplete: "address-line2", className: "sm:col-span-2" })}
            </div>

            <div className="mt-6">
              <label htmlFor="notes" className="label">Delivery notes (optional)</label>
              <textarea id="notes" value={form.notes} onChange={set("notes")} rows={3} className="field" placeholder="Gate code, best time to call…" />
            </div>
            {user && (
              <label className="mt-4 flex items-center gap-2 text-sm cursor-pointer">
                <input type="checkbox" checked={saveAddress} onChange={(e) => setSaveAddress(e.target.checked)} className="accent-ink" />
                Save this address to my account
              </label>
            )}
          </section>

          <section className="card p-6 md:p-8">
            <h2 className="font-display text-xl font-semibold">3. Payment</h2>
            <div className="mt-5 border border-line p-5 flex items-start gap-4">
              <ShieldCheck size={26} strokeWidth={1.5} className="shrink-0" />
              <div className="text-sm">
                <p className="font-medium">Pay securely with Paystack</p>
                <p className="text-muted mt-1">Card, bank transfer, USSD or mobile money. You&apos;ll be redirected to Paystack to complete payment.</p>
                {paymentMode === "test" && (
                  <p className="mt-3 bg-butter px-3 py-2 text-xs">
                    <strong>Test mode:</strong> Paystack keys aren&apos;t configured, so payment will be simulated (development only).
                  </p>
                )}
                {paymentMode === "off" && <p className="mt-3 text-danger text-xs">Online payment is temporarily unavailable.</p>}
              </div>
            </div>
          </section>
        </div>

        <aside className="card p-6 md:p-8 lg:sticky lg:top-28">
          <h2 className="font-display text-xl font-semibold">Order summary</h2>
          <ul className="mt-5 space-y-4 max-h-80 overflow-y-auto pr-1">
            {lines.map((l) => (
              <li key={l.variantId} className="flex gap-3">
                <div className="relative w-16 shrink-0 aspect-[4/5] overflow-hidden bg-stone">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {l.image && <img src={l.image} alt="" className="size-full object-cover" />}
                  <span className="absolute -top-0 -right-0 size-5 bg-ink text-paper text-[0.65rem] grid place-items-center">{l.quantity}</span>
                </div>
                <div className="flex-1 min-w-0 text-sm">
                  <p className="font-medium line-clamp-1">{l.name}</p>
                  <p className="text-muted text-xs">{l.color} · {l.size}</p>
                </div>
                <p className="text-sm font-medium">{formatMoney(l.unitPrice * l.quantity)}</p>
              </li>
            ))}
          </ul>
          <div className="mt-6 pt-6 border-t border-line">
            {discount ? (
              <div className="flex items-center justify-between gap-3 bg-bg px-3 py-2.5 text-sm">
                <span className="flex items-center gap-2"><Tag size={15} /> <strong className="font-medium">{discount.code}</strong> · {discount.label}</span>
                <button type="button" onClick={() => setDiscount(null)} aria-label="Remove code" className="hover:opacity-60"><X size={16} /></button>
              </div>
            ) : (
              <div>
                <label htmlFor="discountCode" className="label">Discount code</label>
                <div className="flex gap-2">
                  <input id="discountCode" value={codeInput} onChange={(e) => setCodeInput(e.target.value.toUpperCase())} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); applyCode(); } }} className="field !py-2.5 uppercase tracking-[0.12em]" placeholder="CODE" />
                  <button type="button" onClick={applyCode} disabled={!codeInput.trim() || checkingCode} className="btn btn-light !px-4 !py-2.5">{checkingCode ? "…" : "Apply"}</button>
                </div>
                {(codeError || errors.discountCode) && <p className="text-xs text-danger mt-1">{codeError || errors.discountCode}</p>}
              </div>
            )}
          </div>
          <dl className="mt-5 space-y-3 text-sm">
            <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{formatMoney(subtotal)}</dd></div>
            {discountValue > 0 && <div className="flex justify-between"><dt className="text-muted">Discount</dt><dd>−{formatMoney(discountValue)}</dd></div>}
            <div className="flex justify-between">
              <dt className="text-muted">Delivery{zone ? ` — ${zone.state || zone.name}` : ""}</dt>
              <dd>{zone ? (deliveryFee === 0 ? "Free" : formatMoney(deliveryFee)) : "Choose your state"}</dd>
            </div>
          </dl>
          <div className="mt-5 pt-5 border-t border-line flex justify-between text-lg font-semibold">
            <span>Total</span><span>{formatMoney(total)}</span>
          </div>
          {error && <p className="mt-4 bg-danger/10 text-danger text-sm px-4 py-3" role="alert">{error}</p>}
          <button disabled={pending || !ready || paymentMode === "off"} className="btn btn-dark w-full mt-6 !py-4">
            <Lock size={15} /> {pending ? "Redirecting to Paystack…" : `Pay ${formatMoney(total)}`}
          </button>
          <p className="mt-4 text-xs text-muted text-center">
            By placing your order you agree to our <Link href="/policies/terms" className="underline">terms</Link> and{" "}
            <Link href="/policies/returns" className="underline">refund policy</Link> (all sales are final).
          </p>
        </aside>
      </form>
    </div>
  );
}

/** Searchable list of every state (and Lagos areas / pickup) with its fee and delivery time. */
function StatePicker({
  zones,
  value,
  amount,
  freeThreshold,
  error,
  onChange,
}: {
  zones: Zone[];
  value: string;
  amount: number;
  freeThreshold: number;
  error?: string;
  onChange: (z: Zone) => void;
}) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const selected = zones.find((z) => z.id === value);
  const shown = useMemo(() => {
    const t = q.trim().toLowerCase();
    return t ? zones.filter((z) => `${z.name} ${z.state}`.toLowerCase().includes(t)) : zones;
  }, [q, zones]);

  return (
    <div className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-labelledby="state-label"
        onClick={() => {
          setOpen((o) => !o);
          setTimeout(() => inputRef.current?.focus(), 0);
        }}
        className={cn("field flex items-center justify-between text-left", open && "!border-ink", error && "!border-danger")}
      >
        <span className={selected ? "" : "text-muted"}>{selected ? selected.name : "Choose your state"}</span>
        <ChevronDown size={18} className={cn("transition-transform", open && "rotate-180")} />
      </button>
      {error && <p className="text-xs text-danger mt-1">{error}</p>}
      {open && (
        <div className="absolute z-30 left-0 right-0 mt-1 bg-paper border border-ink shadow-[0_24px_50px_-20px_rgba(0,0,0,0.35)]">
          <div className="flex items-center gap-2 px-3 border-b border-line">
            <Search size={16} className="text-muted" />
            <input
              ref={inputRef}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") setOpen(false);
                if (e.key === "Enter" && shown[0]) {
                  e.preventDefault();
                  onChange(shown[0]);
                  setOpen(false);
                  setQ("");
                }
              }}
              placeholder="Search 36 states + FCT"
              className="flex-1 py-3 bg-transparent outline-none text-sm"
            />
          </div>
          <ul role="listbox" aria-labelledby="state-label" className="max-h-72 overflow-y-auto">
            {shown.length === 0 && <li className="px-4 py-3 text-sm text-muted">No match. Try another spelling.</li>}
            {shown.map((z) => {
              const fee = zoneDeliveryFee(amount, z, freeThreshold);
              return (
                <li key={z.id} role="option" aria-selected={z.id === value}>
                  <button
                    type="button"
                    onClick={() => {
                      onChange(z);
                      setOpen(false);
                      setQ("");
                    }}
                    className={cn("w-full flex items-center justify-between gap-3 px-4 py-2.5 text-left text-sm hover:bg-bg", z.id === value && "bg-ink text-paper hover:bg-ink")}
                  >
                    <span className="flex items-center gap-2">{z.id === value && <Check size={14} />}{z.name}</span>
                    <span className={cn("text-xs", z.id === value ? "text-paper/70" : "text-muted")}>
                      {fee === 0 ? "Free" : formatMoney(fee)} · {z.eta}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
