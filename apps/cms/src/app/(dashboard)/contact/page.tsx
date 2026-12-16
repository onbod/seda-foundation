"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, Inbox, Mail, MailOpen, Reply, Archive, MessageSquare, Send } from "lucide-react";
import { ComposeEmail } from "@/components/admin/compose-email";
import { contactApi, type MessageCounts } from "@/lib/admin-api";
import { useAdminUser } from "@/components/admin/shell";
import { hasRole, ADMIN_ROLES } from "@/lib/site";
import { MessageDetail, MESSAGE_STATUS } from "@/components/admin/message-detail";
import {
  PageTitle, Btn, SearchBox, FilterSelect, Badge, EmptyBlock, ErrorBlock, SkeletonRows, Pagination, card,
  useDebounced, errorText, fmtDate,
} from "@/components/admin/kit";

type Folder = "all" | "unread" | "read" | "replied" | "archived";
const FOLDERS: { id: Folder; label: string; icon: typeof Inbox }[] = [
  { id: "all", label: "All Messages", icon: Inbox },
  { id: "unread", label: "Unread", icon: Mail },
  { id: "read", label: "Read", icon: MailOpen },
  { id: "replied", label: "Replied", icon: Reply },
  { id: "archived", label: "Archived", icon: Archive },
];

export default function MessagesPage() {
  const me = useAdminUser();
  const [folder, setFolder] = useState<Folder>("all");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const q = useDebounced(search);
  const [data, setData] = useState<{ items: any[]; total: number; totalPages: number } | null>(null);
  const [counts, setCounts] = useState<MessageCounts | null>(null);
  const [error, setError] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const [composing, setComposing] = useState(false);

  const load = useCallback(() => {
    setError("");
    contactApi.list({ page, pageSize: 20, folder, status: status || undefined, search: q || undefined })
      .then(setData)
      .catch((e) => setError(errorText(e, "Messages couldn't be loaded.")));
  }, [page, folder, status, q]);
  const loadCounts = useCallback(() => { contactApi.counts().then(setCounts).catch(() => {}); }, []);
  useEffect(() => { load(); }, [load]);
  useEffect(() => { loadCounts(); }, [loadCounts]);
  // Dashboard links: /contact?open=<id> opens that message.
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("open");
    if (id && /^[0-9a-f-]{36}$/i.test(id)) setOpenId(id);
    // /contact?compose=1 (the dashboard's "Send email") opens a new email.
    if (new URLSearchParams(window.location.search).get("compose")) setComposing(true);
  }, []);
  useEffect(() => { setPage(1); }, [folder, status, q]);

  const refresh = () => { load(); loadCounts(); };
  const items = data?.items ?? [];

  return (
    <div className="max-w-[1500px]">
      <PageTitle
        title="Messages"
        description="Manage messages sent through the website contact form, or send a new email."
        actions={<Btn icon={Send} onClick={() => setComposing(true)}>Send email</Btn>}
      />
      <ComposeEmail open={composing} onClose={() => setComposing(false)} />

      <div className={`${card} grid min-h-[36rem] overflow-hidden lg:grid-cols-[13rem_minmax(0,22rem)_minmax(0,1fr)]`}>
        {/* Folders: a scrolling row on small screens, a column on large ones. Hidden while reading on mobile. */}
        <nav aria-label="Message folders" className={`border-b border-seda-grey p-2 lg:border-b-0 lg:border-r ${openId ? "hidden lg:block" : ""}`}>
          <ul className="flex gap-1 overflow-x-auto lg:flex-col">
            {FOLDERS.map((f) => {
              const on = f.id === folder;
              const n = counts?.[f.id];
              return (
                <li key={f.id} className="shrink-0">
                  <button type="button" aria-current={on ? "true" : undefined} onClick={() => { setFolder(f.id); setOpenId(null); }}
                    className={`flex w-full items-center gap-2.5 whitespace-nowrap rounded-xl px-3 py-2.5 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seda-green ${on ? "bg-[#DDF3D0] text-seda-forest" : "text-seda-dark/80 hover:bg-seda-off"}`}>
                    <f.icon className="h-4 w-4 shrink-0" />
                    <span className="flex-1 text-left">{f.label}</span>
                    {n !== undefined && <span className={`rounded-full px-2 text-xs font-semibold ${f.id === "unread" && n > 0 ? "bg-red-600 text-white" : "bg-seda-off text-stone-600"}`}>{n}</span>}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Message list */}
        <section aria-label="Messages" className={`flex min-w-0 flex-col border-seda-grey lg:border-r ${openId ? "hidden lg:flex" : "flex"}`}>
          <div className="space-y-2 border-b border-seda-grey p-3">
            <SearchBox value={search} onChange={setSearch} placeholder="Search messages…" />
            <FilterSelect label="Status" value={status} onChange={setStatus}
              options={[{ value: "", label: "Any status" }, ...Object.entries(MESSAGE_STATUS).map(([v, s]) => ({ value: v, label: s.label }))]} />
          </div>
          <div className="flex-1 overflow-y-auto">
            {error ? (
              <div className="p-3"><ErrorBlock message={error} onRetry={load} /></div>
            ) : !data ? (
              <SkeletonRows rows={6} />
            ) : items.length === 0 ? (
              <EmptyBlock icon={Inbox} title={q || status ? "No matching messages" : "No messages here"}
                message={q || status ? "Try another search or status." : "Messages sent from the website contact form will appear here."} />
            ) : (
              <ul>
                {items.map((m) => {
                  const st = MESSAGE_STATUS[m.status];
                  return (
                    <li key={m.id}>
                      <button type="button" onClick={() => setOpenId(m.id)} aria-current={openId === m.id ? "true" : undefined}
                        className={`block w-full border-b border-seda-grey px-4 py-3 text-left hover:bg-seda-off focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-seda-green ${openId === m.id ? "bg-[#EEF8E6]" : ""}`}>
                        <div className="flex items-center gap-2">
                          {!m.isRead && <span className="h-2 w-2 shrink-0 rounded-full bg-seda-green" aria-label="Unread" />}
                          <span className={`min-w-0 flex-1 truncate text-sm ${m.isRead ? "text-seda-dark" : "font-bold text-seda-dark"}`}>{m.name}</span>
                          <span className="shrink-0 text-xs text-stone-500">{fmtDate(m.createdAt)}</span>
                        </div>
                        <p className={`mt-0.5 truncate text-sm ${m.isRead ? "text-stone-700" : "font-semibold text-seda-dark"}`}>{m.subject}</p>
                        <div className="mt-1 flex items-center gap-2">
                          <p className="min-w-0 flex-1 truncate text-xs text-stone-500">{m.message}</p>
                          {st && <Badge tone={st.tone}>{st.label}</Badge>}
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
          {data && <Pagination page={page} totalPages={data.totalPages} total={data.total} onPage={setPage} noun="messages" />}
        </section>

        {/* Reading pane */}
        <section aria-label="Message" className={`min-w-0 ${openId ? "block" : "hidden lg:block"}`}>
          {openId ? (
            <>
              <button type="button" onClick={() => setOpenId(null)} className="flex items-center gap-2 px-4 pt-4 text-sm font-semibold text-seda-forest lg:hidden">
                <ArrowLeft className="h-4 w-4" /> Back to messages
              </button>
              <MessageDetail
                id={openId}
                canDelete={hasRole(me?.roles, ADMIN_ROLES)}
                onChanged={refresh}
                onDeleted={() => { setOpenId(null); refresh(); }}
              />
            </>
          ) : (
            <EmptyBlock icon={MessageSquare} title="Select a message" message="Choose a message from the list to read and reply." />
          )}
        </section>
      </div>
    </div>
  );
}
