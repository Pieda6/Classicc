import { prisma } from "./db";

export const DEFAULT_SETTINGS = {
  freeDeliveryThreshold: "15000000", // minor units; 0 disables free delivery
  requireAccount: "1", // "1" = visitors must sign up / log in before browsing
  announcement: "", // top bar text; empty = automatic free-delivery message
  heroProductSlug: "", // product sold from the home page quick-buy panel; empty = newest featured
  heroHeadline: "Timeless Elegance",
  paymentsSeenAt: "",
  adminPasswordHash: "", // set when the owner changes the admin password; never shown anywhere // ISO time an admin last opened Admin → Payments; newer payments count as new
  heroCopy: "Vintage inspiration, modern luxury — a piece that speaks without saying too much.",
};

export type SettingKey = keyof typeof DEFAULT_SETTINGS;

export async function getSetting(key: SettingKey) {
  const row = await prisma.setting.findUnique({ where: { key } });
  return row?.value ?? DEFAULT_SETTINGS[key];
}

export async function getFreeDeliveryThreshold() {
  const n = Number(await getSetting("freeDeliveryThreshold"));
  return Number.isFinite(n) ? n : 0;
}

export async function setSetting(key: SettingKey, value: string) {
  await prisma.setting.upsert({ where: { key }, create: { key, value }, update: { value } });
}

export async function getSettings<K extends SettingKey>(keys: K[]) {
  const rows = await prisma.setting.findMany({ where: { key: { in: keys } } });
  const out = {} as Record<K, string>;
  for (const k of keys) out[k] = rows.find((r) => r.key === k)?.value ?? DEFAULT_SETTINGS[k];
  return out;
}

export async function accountRequired() {
  return (await getSetting("requireAccount")) === "1";
}
