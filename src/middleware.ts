import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySession } from "@/lib/session";

const AUTH_PAGES = ["/account/login", "/account/register", "/account/forgot-password", "/account/reset-password"];

export async function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const session = await verifySession(req.cookies.get(SESSION_COOKIE)?.value);

  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    if (!session) return NextResponse.redirect(new URL(`/admin-login?next=${encodeURIComponent(pathname + search)}`, req.url));
    if (session.role !== "ADMIN") return NextResponse.redirect(new URL(`/admin-login?next=${encodeURIComponent(pathname + search)}`, req.url));
  }

  if (pathname.startsWith("/account") && !AUTH_PAGES.some((p) => pathname.startsWith(p)) && !session) {
    return NextResponse.redirect(new URL(`/account/login?next=${encodeURIComponent(pathname)}`, req.url));
  }

  // Let server components know the current path (used by the members-only gate).
  const headers = new Headers(req.headers);
  headers.set("x-pathname", pathname + search);
  return NextResponse.next({ request: { headers } });
}

export const config = {
  // Every page, but not Next internals, API routes, uploads or static files.
  matcher: ["/((?!_next/|api/|uploads/|favicon|icon|robots.txt|sitemap.xml|.*\\.[a-z0-9]+$).*)"],
};
