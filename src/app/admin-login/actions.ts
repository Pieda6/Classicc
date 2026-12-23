"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createSession } from "@/lib/auth";
import { checkOwnerLogin, ownerAccount, ownerLoginConfigured } from "@/lib/owner";
import { rateLimit } from "@/lib/rate-limit";

export type OwnerLoginState = { error?: string } | undefined;

export async function ownerLogin(_: OwnerLoginState, formData: FormData): Promise<OwnerLoginState> {
  if (!ownerLoginConfigured()) return { error: "Admin login isn't set up on the server yet." };
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!rateLimit(`owner-login:${ip}`, 5, 15 * 60 * 1000)) return { error: "Too many attempts. Please wait 15 minutes." };

  const ok = await checkOwnerLogin(String(formData.get("login") ?? ""), String(formData.get("password") ?? ""));
  if (!ok) return { error: "That login or password isn't right." };

  await createSession(await ownerAccount());
  const next = String(formData.get("next") ?? "");
  redirect(next === "/admin" || next.startsWith("/admin/") ? next : "/admin");
}
