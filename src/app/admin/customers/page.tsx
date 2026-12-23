import { prisma } from "@/lib/db";
import { formatMoney } from "@/lib/money";
import { formatDateTime } from "@/lib/utils";
import { PageHeader, Pagination, Panel, Table } from "@/components/admin/ui";

export const metadata = { title: "Customers" };
export const dynamic = "force-dynamic";

const PAGE = 30;

export default async function Customers({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  const { q = "", page: p } = await searchParams;
  const page = Math.max(1, Number(p) || 1);
  const where = {
    role: "CUSTOMER",
    ...(q && { OR: [{ name: { contains: q, mode: "insensitive" as const } }, { email: { contains: q, mode: "insensitive" as const } }, { phone: { contains: q } }] }),
  };
  const [users, total, spend] = await Promise.all([
    prisma.user.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * PAGE, take: PAGE, include: { _count: { select: { orders: true } } } }),
    prisma.user.count({ where }),
    prisma.order.groupBy({ by: ["userId"], where: { paymentStatus: "PAID", userId: { not: null } }, _sum: { total: true } }),
  ]);
  const spent = (id: string) => spend.find((s) => s.userId === id)?._sum.total ?? 0;
  const href = (n: number) => `/admin/customers?${new URLSearchParams({ ...(q && { q }), page: String(n) })}`;

  return (
    <>
      <PageHeader title="Customers" subtitle={`${total} accounts · everyone who has signed up.`} />
      <Panel>
        <form className="flex gap-2 mb-4">
          <input name="q" defaultValue={q} placeholder="Search name, email or phone" className="field !py-2" />
          <button className="btn btn-dark !py-2">Search</button>
        </form>
        <Table>
          <thead><tr><th>Name</th><th>Email / phone</th><th>Joined</th><th>Email confirmed</th><th>Orders</th><th>Spent</th></tr></thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td className="font-medium">{u.name}</td>
                <td><div>{u.email}</div><div className="text-xs text-muted">{u.phone}</div></td>
                <td className="text-muted whitespace-nowrap">{formatDateTime(u.createdAt)}</td>
                <td>{u.emailVerifiedAt ? "Yes" : <span className="text-muted">Not yet</span>}</td>
                <td>{u._count.orders}</td>
                <td>{formatMoney(spent(u.id))}</td>
              </tr>
            ))}
            {users.length === 0 && <tr><td colSpan={6} className="text-center text-muted py-10">No accounts match.</td></tr>}
          </tbody>
        </Table>
        <Pagination page={page} pages={Math.ceil(total / PAGE)} href={href} />
      </Panel>
    </>
  );
}
