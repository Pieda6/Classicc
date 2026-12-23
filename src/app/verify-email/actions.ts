"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { prisma } from "@/lib/db";
import { destroySession, getCurrentUser } from "@/lib/auth";
import { sendWelcome } from "@/lib/email";
import { rateLimit } from "@/lib/rate-limit";
import { checkEmailCode, issueEmailCode } from "@/lib/verification";

export type VerifyState = { error?: string; success?: string } | undefined;

function safeNext(next: FormDataEntryValue | null) {
  const n = typeof next === "string" ? next : "";
  return n.startsWith("/") && !n.startsWith("//") ? n : "/";
}

async function ipKey(prefix: string) {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  return `${prefix}:${ip}`;
}

export async function verifyEmail(_: VerifyState, formData: FormData): Promise<VerifyState> {
  const user = await getCurrentUser();
  if (!user) redirect("/welcome");
  if (user.emailVerifiedAt) redirect(safeNext(formData.get("next")));
  if (!rateLimit(await ipKey("verify"), 20)) return { error: "Too many tries. Please wait a few minutes." };

  const result = await checkEmailCode(user.id, String(formData.get("code") ?? ""));
  if (result === "wrong") return { error: "That code isn't right. Check the email and try again." };
  if (result === "expired") return { error: "That code has expired. Tap “Send a new code” below." };

  await prisma.order.updateMany({ where: { email: user.email, userId: null }, data: { userId: user.id } });
  await sendWelcome(user.email, user.name);
  redirect(safeNext(formData.get("next")) === "/" && user.role === "ADMIN" ? "/admin" : safeNext(formData.get("next")));
}

export async function resendCode(_: VerifyState): Promise<VerifyState> {
  const user = await getCurrentUser();
  if (!user) redirect("/welcome");
  if (user.emailVerifiedAt) redirect("/");
  if (!rateLimit(await ipKey("resend"), 6)) return { error: "Too many codes sent. Please wait a few minutes." };
  const sent = await issueEmailCode(user);
  return sent ? { success: `New code sent to ${user.email}. Check your spam folder too.` } : { error: "Please wait a minute before asking for another code." };
}

/** Typed the wrong email: remove the unconfirmed account so they can sign up again. */
export async function startOver() {
  const user = await getCurrentUser();
  if (user && !user.emailVerifiedAt) {
    const orders = await prisma.order.count({ where: { userId: user.id } });
    if (orders === 0) await prisma.user.delete({ where: { id: user.id } });
  }
  await destroySession();
  redirect("/welcome");
}
