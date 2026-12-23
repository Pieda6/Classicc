import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { verificationEnabled } from "@/lib/verification";
import { VerifyForm } from "./verify-form";

export const metadata: Metadata = { title: "Confirm your email", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function VerifyEmailPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const safe = next?.startsWith("/") && !next.startsWith("//") ? next : "/";
  const user = await getCurrentUser();
  if (!user) redirect(`/welcome?next=${encodeURIComponent(safe)}`);
  if (user.emailVerifiedAt || !verificationEnabled()) redirect(safe);

  return (
    <div className="min-h-svh grid place-items-center bg-bg px-6 py-12">
      <div className="w-full max-w-md">
        <p className="font-display text-2xl font-semibold tracking-[0.12em] text-center">CLASSICCC</p>
        <div className="card mt-8 p-8 md:p-10">
          <p className="eyebrow text-muted">One last step</p>
          <h1 className="mt-3 font-display text-4xl font-semibold leading-[0.95]">Confirm your email</h1>
          <p className="mt-4 text-[0.92rem] text-muted leading-relaxed">
            We sent a 6-digit code to <strong className="text-ink break-all">{user.email}</strong>. Type it below to enter. It can take a minute to arrive. Check your spam folder too.
          </p>
          <VerifyForm next={safe} />
        </div>
      </div>
    </div>
  );
}
