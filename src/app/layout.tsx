import type { Metadata, Viewport } from "next";
import { Archivo, Figtree } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/components/store/cart-context";
import { WishlistProvider } from "@/components/store/wishlist-context";
import { site } from "@/lib/site";

const body = Figtree({ subsets: ["latin"], variable: "--font-body", display: "swap" });
const display = Archivo({
  subsets: ["latin"],
  variable: "--font-display-face",
  display: "swap",
  axes: ["wdth"],
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} — Timeless Elegance`, template: `%s · ${site.name}` },
  description:
    "CLASSICCC is an expression of identity, confidence and individuality — timeless elegance, vintage influence and modern expression. Move in silence. Let your presence speak.",
  openGraph: { siteName: site.name, type: "website" },
};

export const viewport: Viewport = { themeColor: "#eeebe3" };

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
