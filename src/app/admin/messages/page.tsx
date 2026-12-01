import { prisma } from "@/lib/db";
import { formatDateTime } from "@/lib/utils";
import { PageHeader, Panel } from "@/components/admin/ui";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { deleteMessage, setMessageRead } from "../actions";

export const metadata = { title: "Messages" };
export const dynamic = "force-dynamic";

export default async function Messages() {
  const messages = await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" }, take: 200 });
  const unread = messages.filter((m) => !m.read).length;
  return (
    <>
      <PageHeader title="Messages" subtitle={`From the contact form · ${unread} unread`} />
      <div className="space-y-3">
        {messages.length === 0 && <Panel><p className="text-center text-muted py-8">No messages yet.</p></Panel>}
        {messages.map((m) => (
          <Panel key={m.id} className={m.read ? "opacity-70" : "border-l-4 border-ink"}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-medium">{m.subject}</p>
                <p className="text-sm text-muted mt-1">
                  {m.name} · <a href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject}`)}`} className="underline">{m.email}</a>
                  {m.phone && <> · <a href={`tel:${m.phone}`} className="underline">{m.phone}</a></>}
                  {m.orderNumber && <> · Order {m.orderNumber}</>}
                </p>
              </div>
              <p className="text-xs text-muted">{formatDateTime(m.createdAt)}</p>
            </div>
            <p className="mt-4 text-sm whitespace-pre-line leading-relaxed">{m.message}</p>
            <div className="mt-4 flex gap-5">
              <a href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject}`)}`} className="link-underline !text-[0.7rem]">Reply by email</a>
              <form action={setMessageRead}>
                <input type="hidden" name="id" value={m.id} />
                <input type="hidden" name="read" value={m.read ? "0" : "1"} />
                <button className="link-underline !text-[0.7rem]">{m.read ? "Mark unread" : "Mark read"}</button>
              </form>
              <form action={deleteMessage}>
                <input type="hidden" name="id" value={m.id} />
                <ConfirmButton message="Delete this message?" className="link-underline !text-[0.7rem] text-danger">Delete</ConfirmButton>
              </form>
            </div>
          </Panel>
        ))}
      </div>
    </>
  );
}
