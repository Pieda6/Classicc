"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BellRing, Boxes, ExternalLink, LayoutDashboard, LogOut, Mail, MessageSquare, Package, Percent, Settings, ShoppingCart, Tags, Truck, Users } from "lucide-react";
import { logout } from "@/app/(store)/account/actions";
import { cn } from "@/lib/utils";

const items = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/payments", label: "Payments", icon: BellRing },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/categories", label: "Categories", icon: Tags },
  { href: "/admin/inventory", label: "Inventory", icon: Boxes },
  { href: "/admin/delivery", label: "Delivery", icon: Truck },
  { href: "/admin/discounts", label: "Discounts", icon: Percent },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/messages", label: "Messages", icon: MessageSquare },
  { href: "/admin/subscribers", label: "Newsletter", icon: Mail },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminNav({ name, email, newPayments = 0 }: { name: string; email: string; newPayments?: number }) {
  const pathname = usePathname();
  const isActive = (href: string, exact?: boolean) => (exact ? pathname === href : pathname.startsWith(href));
  // The badge clears once the Payments page is opened.
  const badge = (href: string) =>
    href === "/admin/payments" && newPayments > 0 && !pathname.startsWith(href) ? (
      <span aria-label={`${newPayments} new`} className="ml-auto min-w-5 h-5 px-1.5 rounded-full bg-clay text-paper text-[0.7rem] font-semibold grid place-items-center">
        {newPayments > 99 ? "99+" : newPayments}
      </span>
    ) : null;
  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col bg-ink text-paper sticky top-0 h-screen p-5">
        <Link href="/admin" className="font-display text-2xl font-semibold tracking-[0.12em] px-3 pt-2">CLASSICCC</Link>
        <p className="px-3 mt-1 text-[0.65rem] tracking-[0.3em] uppercase text-paper/45">Admin</p>
        <nav className="mt-8 flex flex-col gap-1">
          {items.map(({ href, label, icon: Icon, exact }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors",
                isActive(href, exact) ? "bg-paper text-ink font-medium" : "text-paper/70 hover:text-paper hover:bg-paper/10",
              )}
            >
              <Icon size={18} strokeWidth={1.7} /> {label}
              {badge(href)}
            </Link>
          ))}
        </nav>
        <div className="mt-auto space-y-1">
          <Link href="/" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-paper/70 hover:text-paper hover:bg-paper/10">
            <ExternalLink size={18} strokeWidth={1.7} /> View store
          </Link>
          <form action={logout}>
            <button className="w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-paper/70 hover:text-paper hover:bg-paper/10">
              <LogOut size={18} strokeWidth={1.7} /> Log out
            </button>
          </form>
          <div className="px-3 pt-4 border-t border-paper/10 mt-3">
            <p className="text-sm font-medium truncate">{name}</p>
            <p className="text-xs text-paper/50 truncate">{email}</p>
          </div>
        </div>
      </aside>

      {/* Mobile top bar */}
      <div className="lg:hidden bg-ink text-paper sticky top-0 z-30">
        <div className="flex items-center justify-between px-4 h-14">
          <Link href="/admin" className="font-display text-lg font-semibold tracking-[0.12em]">CLASSICCC <span className="text-paper/50 text-xs tracking-[0.2em]">ADMIN</span></Link>
          <Link href="/" className="text-xs text-paper/70">View store</Link>
        </div>
        <nav className="flex gap-1 overflow-x-auto no-scrollbar px-3 pb-3">
          {items.map(({ href, label, exact }) => (
            <Link key={href} href={href} className={cn("rounded-full px-3.5 py-1.5 text-xs whitespace-nowrap flex items-center gap-1.5", isActive(href, exact) ? "bg-paper text-ink" : "text-paper/70 bg-paper/10")}>
              {label}
              {badge(href)}
            </Link>
          ))}
        </nav>
      </div>
    </>
  );
}
