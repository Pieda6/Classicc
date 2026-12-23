import { getSettings } from "@/lib/settings";
import { PageHeader, Panel } from "@/components/admin/ui";
import { AdminPasswordForm, SettingsForm } from "@/components/admin/more-forms";

export const metadata = { title: "Settings" };
export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const settings = await getSettings(["requireAccount", "announcement", "heroProductSlug", "heroHeadline", "heroCopy"]);
  return (
    <>
      <PageHeader title="Settings" subtitle="Who can enter the store and the announcement bar." />
      <div className="grid xl:grid-cols-[1fr_380px] gap-4 items-start">
        <Panel><SettingsForm settings={settings} /></Panel>
        <div className="space-y-4">
        <Panel title="Admin password">
          <p className="text-sm text-muted mb-3">Only you can log in to Admin, at <strong className="text-ink">/admin-login</strong>. Change the password here whenever you like, and don&apos;t share it.</p>
          <AdminPasswordForm />
        </Panel>
        <Panel title="Where other things live">
          <ul className="text-sm space-y-3 text-muted">
            <li><strong className="text-ink font-medium">Delivery fees & free delivery</strong> — Admin → Delivery.</li>
            <li><strong className="text-ink font-medium">Prices, photos, sizes & stock</strong> — Admin → Products.</li>
            <li><strong className="text-ink font-medium">Contact email, phone, WhatsApp & socials</strong> — set on the server (Vercel environment variables) so they also appear in emails.</li>
            <li><strong className="text-ink font-medium">Payments</strong> — connected with Paystack keys on the server.</li>
          </ul>
        </Panel>
        </div>
      </div>
    </>
  );
}
