import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { OwnerLoginForm } from "./form";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminLoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const user = await getCurrentUser();
  const target = next === "/admin" || next?.startsWith("/admin/") ? next : "/admin";
  if (user?.role === "ADMIN") redirect(target);
  return (
    <div className="min-h-svh grid place-items-center bg-ink px-6 py-12">
      <div className="w-full max-w-sm">
        <p className="font-display text-2xl font-semibold tracking-[0.12em] text-center text-paper">CLASSICCC</p>
        <p className="mt-1 text-center text-[0.65rem] tracking-[0.3em] uppercase text-paper/45">Admin</p>
        <div className="mt-8 bg-paper p-8">
          <OwnerLoginForm next={target} />
        </div>
      </div>
    </div>
  );
}
