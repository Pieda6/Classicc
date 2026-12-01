import type { Metadata, Viewport } from "next";
import { Barlow_Condensed, DM_Mono } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/components/store/cart-context";
import { WishlistProvider } from "@/components/store/wishlist-context";
import { site } from "@/lib/site";

const body = DM_Mono({ subsets: ["latin"], weight: ["300", "400", "500"], variable: "--font-body", display: "swap" });
const display = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-display-face",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} — Timeless Elegance`, template: `%s · ${site.name}` },
  description:
    "CLASSICCC blends vintage inspiration with modern luxury — pieces that speak without saying too much. Move in silence. Leave a lasting impression.",
  openGraph: { siteName: site.name, type: "website" },
};

export const viewport: Viewport = { themeColor: "#f1f1f3" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${body.variable} ${display.variable}`} suppressHydrationWarning>
      <head>
        {/* Restore Shop / Admire mode before paint so prices don't flash. */}
        <script dangerouslySetInnerHTML={{ __html: `try{if(localStorage.getItem("classiccc-mode")==="admire")document.documentElement.dataset.mode="admire"}catch(e){}` }} />
      </head>
      <body className="font-sans min-h-screen">
        <CartProvider>
          <WishlistProvider>{children}</WishlistProvider>
        </CartProvider>
      </body>
    </html>
  );
}
