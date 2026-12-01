import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

/** CSV of all newsletter subscribers (admins only). */
export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") return new Response("Not allowed", { status: 403 });
  const rows = await prisma.subscriber.findMany({ orderBy: { createdAt: "asc" } });
  const csv = ["email,source,joined", ...rows.map((r) => `${r.email},${r.source},${r.createdAt.toISOString()}`)].join("\n");
  return new Response(csv, {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="classiccc-subscribers.csv"` },
  });
}
