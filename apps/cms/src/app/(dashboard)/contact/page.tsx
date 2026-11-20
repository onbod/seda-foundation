"use client";

import { useCallback, useEffect, useState } from "react";
import { contactApi } from "@/lib/admin-api";
import { PageHeader } from "@/components/admin/page-header";
import { Button, Card } from "@/components/admin/ui";
import { formatDate } from "@/lib/format";

export default function ContactMessagesPage() {
  const [data, setData] = useState<any>(null);
  const [page, setPage] = useState(1);
  const pageSize = 20;

  const load = useCallback(async () => {
    setData(await contactApi.list({ page, pageSize }).catch(() => null));
  }, [page]);

  useEffect(() => { load(); }, [load]);

  const totalPages = Math.max(1, Math.ceil((data?.total ?? 0) / pageSize));

  return (
    <div>
      <PageHeader title="Contact Messages" description="Enquiries submitted through the website." />
      <div className="space-y-4">
        {(data?.items ?? []).map((m: any) => (
          <Card key={m.id} className={`p-5 ${m.isRead ? "opacity-70" : ""}`}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-semibold text-stone-900">{m.subject}</p>
                <p className="mt-1 text-sm text-stone-600">{m.name} · {m.email}{m.phone ? ` · ${m.phone}` : ""}</p>
                <p className="mt-1 text-xs text-stone-400">{formatDate(m.createdAt)}</p>
              </div>
              {!m.isRead && (
                <Button size="sm" variant="outline" onClick={async () => { await contactApi.markRead(m.id); load(); }}>Mark read</Button>
              )}
            </div>
            <p className="mt-3 whitespace-pre-wrap text-sm text-stone-700">{m.message}</p>
          </Card>
        ))}
        {(data?.items ?? []).length === 0 && <p className="text-sm text-stone-500">No messages.</p>}
      </div>
      {totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between">
          <p className="text-sm text-stone-500">{data?.total ?? 0} messages</p>
          <div className="flex gap-1">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Prev</Button>
            <span className="px-3 py-1.5 text-sm text-stone-600">{page} / {totalPages}</span>
            <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>Next</Button>
          </div>
        </div>
      )}
    </div>
  );
}
