import { prisma } from "@/lib/db";
import { formatDateTime } from "@/lib/utils";
import { PageHeader, Pagination, Panel, Table } from "@/components/admin/ui";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { deleteSubscriber } from "../actions";

export const metadata = { title: "Newsletter" };
export const dynamic = "force-dynamic";

const PAGE = 50;

export default async function Subscribers({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const page = Math.max(1, Number((await searchParams).page) || 1);
  const [rows, total] = await Promise.all([
    prisma.subscriber.findMany({ orderBy: { createdAt: "desc" }, skip: (page - 1) * PAGE, take: PAGE }),
    prisma.subscriber.count(),
  ]);
  return (
    <>
      <PageHeader
        title="Newsletter"
        subtitle={`${total} people joined “the silence” from the site, sign-up page and footer.`}
        action={<a href="/admin/subscribers/export" className="btn btn-dark">Download CSV</a>}
      />
      <Panel>
        <Table>
          <thead><tr><th>Email</th><th>Joined from</th><th>Date</th><th></th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="font-medium">{r.email}</td>
                <td className="capitalize">{r.source}</td>
                <td className="text-muted">{formatDateTime(r.createdAt)}</td>
                <td className="text-right">
                  <form action={deleteSubscriber}>
                    <input type="hidden" name="id" value={r.id} />
                    <ConfirmButton message={`Remove ${r.email}?`} className="link-underline !text-[0.7rem] text-danger">Remove</ConfirmButton>
                  </form>
                </td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={4} className="text-center text-muted py-10">No subscribers yet.</td></tr>}
          </tbody>
        </Table>
        <Pagination page={page} pages={Math.ceil(total / PAGE)} href={(n) => `/admin/subscribers?page=${n}`} />
      </Panel>
    </>
  );
}
