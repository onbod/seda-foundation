"use client";

/**
 * One enquiry with its reply history: used by Messages (inbox) and Donations (donation enquiries).
 * Replies are sent through the site's email service and recorded with their delivery status.
 */
import { useEffect, useState } from "react";
import { Archive, ArchiveRestore, Mail, MailOpen, Phone, Reply, Send, Trash2, StickyNote } from "lucide-react";
import { contactApi } from "@/lib/admin-api";
import {
  Badge, Btn, ErrorBlock, FormField, SkeletonRows, inputClass, useConfirm, useToast, errorText, fmtDate, type BadgeTone,
} from "@/components/admin/kit";

export const MESSAGE_STATUS: Record<string, { label: string; tone: BadgeTone }> = {
  NEW: { label: "New", tone: "blue" },
  IN_REVIEW: { label: "In Review", tone: "amber" },
  REPLIED: { label: "Responded", tone: "green" },
  CLOSED: { label: "Closed", tone: "grey" },
};

const DELIVERY: Record<string, { label: string; tone: BadgeTone }> = {
  SENT: { label: "Sent", tone: "green" },
  FAILED: { label: "Not delivered", tone: "red" },
  NOT_CONFIGURED: { label: "Not sent: email not set up", tone: "amber" },
};

export function MessageDetail({
  id, onChanged, onDeleted, canDelete, statusLabel = "Status",
}: {
  id: string;
  /** Called after any change, so lists and counts can refresh. */
  onChanged: () => void;
  onDeleted: () => void;
  canDelete: boolean;
  statusLabel?: string;
}) {
  const confirm = useConfirm();
  const toast = useToast();
  const [msg, setMsg] = useState<any>(null);
  const [error, setError] = useState("");
  const [replyOpen, setReplyOpen] = useState(false);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState("");

  const load = () => {
    setError("");
    contactApi.get(id)
      .then((m) => {
        setMsg(m);
        setNotes(m.adminNotes ?? "");
        setSubject(m.subject?.startsWith("Re:") ? m.subject : `Re: ${m.subject ?? "your message"}`);
        // Opening an unread message marks it read.
        if (!m.isRead) contactApi.update(id, { isRead: true }).then((u) => { setMsg((p: any) => ({ ...p, ...u })); onChanged(); }).catch(() => {});
      })
      .catch((e) => setError(errorText(e, "This message couldn't be loaded.")));
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { setMsg(null); setReplyOpen(false); setBody(""); load(); }, [id]);

  async function change(data: Parameters<typeof contactApi.update>[1], done: string) {
    setBusy(Object.keys(data)[0] ?? "x");
    try {
      const u = await contactApi.update(id, data);
      setMsg((p: any) => ({ ...p, ...u }));
      toast("success", done);
      onChanged();
    } catch (e) {
      toast("error", errorText(e));
    } finally {
      setBusy("");
    }
  }

  async function sendReply(e: React.FormEvent) {
    e.preventDefault();
    if (!subject.trim() || body.trim().length < 2) return toast("error", "Write a subject and a message.");
    setBusy("reply");
    try {
      const r = await contactApi.reply(id, { subject: subject.trim(), body: body.trim() });
      if (r.deliveryStatus === "SENT") toast("success", `Reply sent to ${msg.email}.`);
      else if (r.deliveryStatus === "NOT_CONFIGURED") toast("error", "Email sending isn't set up yet, so the reply was saved but not sent.");
      else toast("error", "The email service didn't accept the reply. It was saved; try again later.");
      setBody("");
      setReplyOpen(false);
      load();
      onChanged();
    } catch (e2) {
      toast("error", errorText(e2));
    } finally {
      setBusy("");
    }
  }

  async function remove() {
    if (!(await confirm({ title: "Delete message?", message: "The message and its reply history will be permanently deleted.", confirmLabel: "Delete", danger: true }))) return;
    try {
      await contactApi.remove(id);
      toast("success", "Message deleted.");
      onDeleted();
    } catch (e) {
      toast("error", errorText(e));
    }
  }

  if (error) return <div className="p-4"><ErrorBlock message={error} onRetry={load} /></div>;
  if (!msg) return <SkeletonRows rows={6} />;
  const st = MESSAGE_STATUS[msg.status] ?? { label: msg.status, tone: "grey" as BadgeTone };

  return (
    <article className="flex flex-col gap-5 p-4 sm:p-6">
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-seda-grey pb-4">
        <div className="min-w-0">
          <h2 className="break-words font-serif text-lg font-bold text-seda-forest">{msg.subject}</h2>
          <p className="mt-1 text-sm text-seda-dark"><span className="font-semibold">{msg.name}</span> &lt;<a href={`mailto:${msg.email}`} className="break-all text-seda-green hover:underline">{msg.email}</a>&gt;</p>
          {msg.phone && <p className="mt-0.5 flex items-center gap-1 text-sm text-stone-600"><Phone className="h-3.5 w-3.5" /> <a href={`tel:${msg.phone}`} className="hover:underline">{msg.phone}</a></p>}
          <p className="mt-0.5 text-xs text-stone-500">{fmtDate(msg.createdAt, true)}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={st.tone}>{st.label}</Badge>
          {msg.archivedAt && <Badge tone="grey">Archived</Badge>}
        </div>
      </header>

      <div className="whitespace-pre-wrap break-words text-sm leading-relaxed text-seda-dark">{msg.message}</div>

      <div className="flex flex-wrap gap-2">
        <Btn icon={Reply} onClick={() => setReplyOpen((v) => !v)}>Reply</Btn>
        <Btn variant="secondary" icon={msg.isRead ? Mail : MailOpen} loading={busy === "isRead"}
          onClick={() => change({ isRead: !msg.isRead }, msg.isRead ? "Marked as unread." : "Marked as read.")}>
          {msg.isRead ? "Mark unread" : "Mark read"}
        </Btn>
        <Btn variant="secondary" icon={msg.archivedAt ? ArchiveRestore : Archive} loading={busy === "archived"}
          onClick={() => change({ archived: !msg.archivedAt }, msg.archivedAt ? "Moved back to the inbox." : "Archived.")}>
          {msg.archivedAt ? "Unarchive" : "Archive"}
        </Btn>
        {canDelete && <Btn variant="secondary" icon={Trash2} className="text-red-700" onClick={remove}>Delete</Btn>}
        <label className="ml-auto flex items-center gap-2 text-sm">
          <span className="text-stone-600">{statusLabel}</span>
          <select value={msg.status} disabled={busy === "status"} onChange={(e) => change({ status: e.target.value }, "Status updated.")}
            className="rounded-xl border border-seda-grey bg-white px-3 py-2 text-sm">
            {Object.entries(MESSAGE_STATUS).map(([v, s]) => <option key={v} value={v}>{s.label}</option>)}
          </select>
        </label>
      </div>

      {replyOpen && (
        <form onSubmit={sendReply} className="space-y-3 rounded-2xl border border-seda-grey bg-seda-off p-4">
          <p className="text-sm text-stone-600">Replying to <span className="font-semibold text-seda-dark">{msg.email}</span></p>
          <FormField label="Subject" required>{(fid) => <input id={fid} value={subject} maxLength={300} onChange={(e) => setSubject(e.target.value)} className={inputClass} />}</FormField>
          <FormField label="Message" required>{(fid) => <textarea id={fid} rows={6} value={body} maxLength={10000} onChange={(e) => setBody(e.target.value)} className={inputClass} />}</FormField>
          <div className="flex flex-wrap justify-end gap-2">
            <Btn variant="secondary" onClick={() => setReplyOpen(false)}>Cancel</Btn>
            <Btn type="submit" icon={Send} loading={busy === "reply"}>Send Reply</Btn>
          </div>
        </form>
      )}

      {msg.replies?.length > 0 && (
        <section aria-labelledby={`replies-${id}`}>
          <h3 id={`replies-${id}`} className="mb-2 text-sm font-semibold text-seda-dark">Replies ({msg.replies.length})</h3>
          <ol className="space-y-3">
            {msg.replies.map((r: any) => {
              const d = DELIVERY[r.deliveryStatus] ?? { label: r.deliveryStatus, tone: "grey" as BadgeTone };
              return (
                <li key={r.id} className="rounded-xl border border-seda-grey bg-white p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500">
                    <span>{r.sentBy ?? "Staff"} · {fmtDate(r.createdAt, true)}</span>
                    <Badge tone={d.tone}>{d.label}</Badge>
                  </div>
                  <p className="mt-1 text-sm font-semibold text-seda-dark">{r.subject}</p>
                  <p className="mt-1 whitespace-pre-wrap break-words text-sm text-stone-700">{r.body}</p>
                </li>
              );
            })}
          </ol>
        </section>
      )}

      <section>
        <FormField label="Internal notes" hint="Only visible to staff in the CMS.">
          {(fid) => <textarea id={fid} rows={3} value={notes} maxLength={5000} onChange={(e) => setNotes(e.target.value)} className={inputClass} />}
        </FormField>
        <div className="mt-2 flex justify-end">
          <Btn variant="secondary" size="sm" icon={StickyNote} loading={busy === "adminNotes"} disabled={notes === (msg.adminNotes ?? "")}
            onClick={() => change({ adminNotes: notes.trim() || null }, "Notes saved.")}>Save notes</Btn>
        </div>
      </section>
    </article>
  );
}
