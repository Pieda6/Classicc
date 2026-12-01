"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";

export type NewsletterState = { ok?: boolean; error?: string } | undefined;

export async function subscribe(_: NewsletterState, formData: FormData): Promise<NewsletterState> {
  if (formData.get("company")) return { ok: true }; // honeypot
  const email = z.string().trim().toLowerCase().email().safeParse(formData.get("email"));
  if (!email.success) return { error: "Enter a valid email address." };
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!rateLimit(`newsletter:${ip}`, 8)) return { error: "Too many attempts. Please try again later." };
  const source = String(formData.get("source") ?? "site").slice(0, 30);
  await prisma.subscriber.upsert({ where: { email: email.data }, create: { email: email.data, source }, update: {} });
  return { ok: true };
}
