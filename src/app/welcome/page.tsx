import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { Welcome } from "./welcome";

export const metadata: Metadata = { title: "Welcome", description: "Join CLASSICCC — timeless elegance. Sign up or log in to enter the house." };
export const dynamic = "force-dynamic";

export default async function WelcomePage({ searchParams }: { searchParams: Promise<{ next?: string; mode?: string }> }) {
  const { next, mode } = await searchParams;
  const safe = next?.startsWith("/") && !next.startsWith("//") ? next : "/";
  if (await getCurrentUser()) redirect(safe);
  return <Welcome next={safe} initialMode={mode === "login" ? "login" : "signup"} />;
}
