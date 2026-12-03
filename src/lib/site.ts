export const site = {
  name: "CLASSICCC",
  tagline: "Move in silence. Let your presence speak.",
  url:
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000"),
  email: process.env.NEXT_PUBLIC_STORE_EMAIL || "classicccghost@gmail.com",
  phone: process.env.NEXT_PUBLIC_STORE_PHONE || "+234 915 894 9150",
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "2349158949150",
  // Not provided yet: anything left empty is simply not shown on the site.
  address: process.env.NEXT_PUBLIC_STORE_ADDRESS || "",
  hours: process.env.NEXT_PUBLIC_STORE_HOURS || "",
  socials: {
    instagram: process.env.NEXT_PUBLIC_INSTAGRAM || "",
    tiktok: process.env.NEXT_PUBLIC_TIKTOK || "",
    x: process.env.NEXT_PUBLIC_X || "",
  },
};

export function whatsappLink(message = "Hi CLASSICCC, I need help with") {
  return `https://wa.me/${site.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
}
