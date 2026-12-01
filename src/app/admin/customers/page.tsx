import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { formatMoney } from "@/lib/money";
import { formatDateTime } from "@/lib/utils";
import { PageHeader, Pagination, Panel, Table } from "@/components/admin/ui";
import { GrantAdminForm } from "@/components/admin/more-forms";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { setUserRole } from "../actions";

export const metadata = { title: "Customers" };
export const dynamic = "force-dynamic";

const PAGE = 30;

export default async function Customers({ searchParams }: { searchParams: Promise<{ q?: string; page?: string; role?: string }> }) {
  const me = await requireAdmin();
  const { q = "", page: p, role } = await searchParams;
  const page = Math.max(1, Number(p) || 1);
  const where = {
    ...(q && { OR: [{ name: { contains: q, mode: "insensitive" as const } }, { email: { contains: q, mode: "insensitive" as const } }, { phone: { contains: q } }] }),
    ...(role === "ADMIN" && { role: "ADMIN" }),
  };
  const [users, total, spend] = await Promise.all([
    prisma.user.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * PAGE, take: PAGE, include: { _count: { select: { orders: true } } } }),
    prisma.user.count({ where }),
    prisma.order.groupBy({ by: ["userId"], where: { paymentStatus: "PAID", userId: { not: null } }, _sum: { total: true } }),
  ]);
  const spent = (id: string) => spend.find((s) => s.userId === id)?._sum.total ?? 0;
  const href = (n: number) => `/admin/customers?${new URLSearchParams({ ...(q && { q }), ...(role && { role }), page: String(n) })}`;

  return (
    <>
      <PageHeader title="Customers" subtitle={`${total} ${role === "ADMIN" ? "admins" : "accounts"} · everyone who has signed up.`} />
      <div className="grid xl:grid-cols-[1fr_340px] gap-4 items-start">
        <Panel>
          <form className="flex gap-2 mb-4">
            <input name="q" defaultValue={q} placeholder="Search name, email or phone" className="field !py-2" />
            <select name="role" defaultValue={role ?? ""} className="field !py-2 !w-40"><option value="">Everyone</option><option value="ADMIN">Admins only</option></select>
            <button className="btn btn-dark !py-2">Search</button>
          </form>
          <Table>
            <thead><tr><th>Name</th><th>Email / phone</th><th>Joined</th><th>Orders</th><th>Spent</th><th>Role</th><th></th></tr></thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="font-medium">{u.name}</td>
                  <td><div>{u.email}</div><div className="text-xs text-muted">{u.phone}</div></td>
                  <td className="text-muted whitespace-nowrap">{formatDateTime(u.createdAt)}</td>
                  <td>{u._count.orders}</td>
                  <td>{formatMoney(spent(u.id))}</td>
                  <td>{u.role === "ADMIN" ? <span className="bg-ink text-paper text-[0.65rem] font-semibold tracking-wider uppercase px-2 py-1">Admin</span> : "Customer"}</td>
                  <td className="text-right whitespace-nowrap">
                    {u.id !== me.id && (
                      <form action={setUserRole} className="inline">
                        <input type="hidden" name="id" value={u.id} />
                        <input type="hidden" name="role" value={u.role === "ADMIN" ? "CUSTOMER" : "ADMIN"} />
                        <ConfirmButton message={u.role === "ADMIN" ? `Remove admin access from ${u.name}?` : `Give ${u.name} full admin access?`} className="link-underline !text-[0.7rem]">
                          {u.role === "ADMIN" ? "Remove admin" : "Make admin"}
                        </ConfirmButton>
                      </form>
                    )}
                  </td>
                </tr>
              ))}
              {users.length === 0 && <tr><td colSpan={7} className="text-center text-muted py-10">No accounts match.</td></tr>}
            </tbody>
          </Table>
          <Pagination page={page} pages={Math.ceil(total / PAGE)} href={href} />
        </Panel>
        <Panel title="Give someone admin access"><GrantAdminForm /></Panel>
      </div>
    </>
  );
}
