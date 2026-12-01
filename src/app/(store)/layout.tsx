import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { AnnouncementBar } from "@/components/store/announcement-bar";
import { Header } from "@/components/store/header";
import { Footer } from "@/components/store/footer";
import { MobileTabBar } from "@/components/store/mobile-tab-bar";
import { CartDrawer } from "@/components/store/cart-drawer";
import { CustomCursor } from "@/components/store/motion";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getFreeDeliveryThreshold, getSettings } from "@/lib/settings";

/** Pages anyone can open while the store is members-only. */
const OPEN_PATHS = ["/account/login", "/account/register", "/account/forgot-password", "/account/reset-password", "/policies", "/contact", "/checkout/verify"];

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const [user, freeThreshold, settings, categories] = await Promise.all([
    getCurrentUser(),
    getFreeDeliveryThreshold(),
    getSettings(["requireAccount", "announcement"]),
    prisma.category.findMany({ orderBy: { sortOrder: "asc" }, select: { name: true, slug: true, group: true } }),
  ]);

  if (!user && settings.requireAccount === "1") {
    const path = (await headers()).get("x-pathname") ?? "/";
    if (!OPEN_PATHS.some((p) => path.startsWith(p))) redirect(`/welcome${path !== "/" ? `?next=${encodeURIComponent(path)}` : ""}`);
  }

  return (
    <>
      <AnnouncementBar freeThreshold={freeThreshold} text={settings.announcement} />
      <Header user={user ? { name: user.name, role: user.role } : null} categories={categories} />
      <main>{children}</main>
      <Footer categories={categories} />
      <MobileTabBar />
      <CartDrawer freeThreshold={freeThreshold} />
      <CustomCursor />
    </>
  );
}
