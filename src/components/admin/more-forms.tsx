"use client";

import { useActionState } from "react";
import { grantAdminByEmail, saveDiscount, saveSettings, type AdminState } from "@/app/admin/actions";
import { FormMessage, SubmitButton } from "@/components/store/form-bits";

export type StoreSettings = { requireAccount: string; announcement: string; heroProductSlug: string; heroHeadline: string; heroCopy: string };

export function SettingsForm({ settings, products }: { settings: StoreSettings; products: { slug: string; name: string }[] }) {
  const [state, action] = useActionState<AdminState, FormData>(saveSettings, undefined);
  return (
    <form action={action} className="space-y-6">
      <FormMessage state={state} />
      <section className="space-y-3">
        <h3 className="eyebrow">Access</h3>
        <label className="flex items-start gap-3 cursor-pointer">
          <input type="checkbox" name="requireAccount" defaultChecked={settings.requireAccount === "1"} className="mt-1 accent-ink size-4" />
          <span className="text-sm">
            <strong className="font-medium">Members only</strong> — visitors must sign up or log in before they can browse the store.
            <span className="block text-muted text-xs mt-1">Policies, contact and the sign-in pages stay open to everyone. Turn this off to let anyone browse and only ask for an account at checkout.</span>
          </span>
        </label>
      </section>
      <section className="space-y-3">
        <h3 className="eyebrow">Announcement bar</h3>
        <input name="announcement" defaultValue={settings.announcement} maxLength={160} className="field" placeholder="Leave empty to show the free-delivery message" />
      </section>
      <section className="space-y-3">
        <h3 className="eyebrow">Home page</h3>
        <div>
          <label className="label" htmlFor="heroProductSlug">Product sold from the home page panel</label>
          <select id="heroProductSlug" name="heroProductSlug" defaultValue={settings.heroProductSlug} className="field">
            <option value="">Automatic — newest featured product in stock</option>
            {products.map((p) => <option key={p.slug} value={p.slug}>{p.name}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="heroHeadline">Hero headline</label>
          <input id="heroHeadline" name="heroHeadline" defaultValue={settings.heroHeadline} maxLength={60} className="field" />
        </div>
        <div>
          <label className="label" htmlFor="heroCopy">Hero text</label>
          <textarea id="heroCopy" name="heroCopy" defaultValue={settings.heroCopy} maxLength={300} rows={3} className="field" />
        </div>
      </section>
      <SubmitButton pendingText="Saving…">Save settings</SubmitButton>
    </form>
  );
}

export function GrantAdminForm() {
  const [state, action] = useActionState<AdminState, FormData>(grantAdminByEmail, undefined);
  return (
    <form action={action} className="space-y-3">
      <FormMessage state={state} />
      <div className="flex gap-2">
        <input name="email" type="email" required placeholder="name@example.com" className="field" aria-label="Email of the person to make admin" />
        <SubmitButton pendingText="…">Make admin</SubmitButton>
      </div>
      <p className="text-xs text-muted">They need an account first. Emails in the ADMIN_EMAILS setting on the server become admins automatically when they sign up.</p>
    </form>
  );
}

export type DiscountRow = {
  id: string;
  code: string;
  type: string;
  value: string;
  minSubtotal: string;
  maxUses: string;
  startsAt: string;
  endsAt: string;
  active: boolean;
};

export function DiscountForm({ discount, onDoneHref }: { discount?: DiscountRow; onDoneHref?: string }) {
  const [state, action] = useActionState<AdminState, FormData>(saveDiscount, undefined);
  return (
    <form action={action} className="space-y-3" key={discount?.id ?? "new"}>
      <FormMessage state={state} />
      {discount && <input type="hidden" name="id" value={discount.id} />}
      <div><label className="label">Code</label><input name="code" defaultValue={discount?.code} className="field uppercase tracking-[0.12em]" placeholder="WELCOME10" required /></div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label">Type</label>
          <select name="type" defaultValue={discount?.type ?? "PERCENT"} className="field">
            <option value="PERCENT">Percent off</option>
            <option value="FIXED">Amount off (₦)</option>
          </select>
        </div>
        <div><label className="label">Value</label><input name="value" defaultValue={discount?.value} inputMode="decimal" className="field" placeholder="10" required /></div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div><label className="label">Minimum order (₦)</label><input name="minSubtotal" defaultValue={discount?.minSubtotal} inputMode="decimal" className="field" placeholder="None" /></div>
        <div><label className="label">Usage limit</label><input name="maxUses" defaultValue={discount?.maxUses} inputMode="numeric" className="field" placeholder="Unlimited" /></div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div><label className="label">Starts</label><input name="startsAt" type="date" defaultValue={discount?.startsAt} className="field" /></div>
        <div><label className="label">Ends</label><input name="endsAt" type="date" defaultValue={discount?.endsAt} className="field" /></div>
      </div>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="active" defaultChecked={discount?.active ?? true} className="accent-ink" /> Active</label>
      <div className="flex gap-2">
        <SubmitButton pendingText="Saving…">{discount ? "Save code" : "Create code"}</SubmitButton>
        {discount && onDoneHref && <a href={onDoneHref} className="btn btn-light">Cancel</a>}
      </div>
    </form>
  );
}
