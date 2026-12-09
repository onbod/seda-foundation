"use client";

import { useCallback, useEffect, useState } from "react";
import type { PledgeDto, PledgeStatus } from "@dbc/types";
import { pledgesApi } from "@/lib/admin-api";
import { PageHeader } from "@/components/admin/page-header";
import { Button, Card, Input, Select, Textarea } from "@/components/admin/ui";
import { formatCurrency, formatDate } from "@/lib/format";

const STATUSES: PledgeStatus[] = ["NEW", "CONTACTED", "FULFILLED", "CANCELLED"];
const LABEL: Record<PledgeStatus, string> = {
  NEW: "New",
  CONTACTED: "Contacted",
  FULFILLED: "Fulfilled",
  CANCELLED: "Cancelled",
};
const BADGE: Record<PledgeStatus, string> = {
  NEW: "bg-sky-100 text-sky-800",
  CONTACTED: "bg-amber-100 text-amber-800",
  FULFILLED: "bg-emerald-100 text-emerald-800",
  CANCELLED: "bg-stone-200 text-stone-600",
};

export default function PledgesPage() {
  const [data, setData] = useState<{ items: PledgeDto[]; total: number } | null>(null);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const pageSize = 20;

  const load = useCallback(async () => {
    try {
      setData(await pledgesApi.list({ page, pageSize, status: status || undefined, search: query || undefined }));
      setError("");
    } catch {
      setError("Could not load pledges.");
    }
  }, [page, status, query]);

  useEffect(() => { load(); }, [load]);

  const totalPages = Math.max(1, Math.ceil((data?.total ?? 0) / pageSize));

  return (
    <div>
      <PageHeader title="Pledges" description="Promises to give, submitted through the website's pledge form. Follow up with each donor and update the status." />

      <form
        className="mb-5 flex flex-wrap items-center gap-3"
        onSubmit={(e) => { e.preventDefault(); setPage(1); setQuery(search.trim()); }}
      >
        <div className="w-56">
          <Select value={status} onChange={(e) => { setPage(1); setStatus(e.target.value); }} aria-label="Filter by status">
            <option value="">All statuses</option>
            {STATUSES.map((s) => <option key={s} value={s}>{LABEL[s]}</option>)}
          </Select>
        </div>
        <div className="w-72">
          <Input placeholder="Search name or email" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <Button type="submit" variant="outline" size="sm">Search</Button>
      </form>

      {error && <p className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}

      <div className="space-y-4">
        {(data?.items ?? []).map((p) => <PledgeCard key={p.id} pledge={p} onChange={load} />)}
        {data && data.items.length === 0 && <p className="text-sm text-stone-500">No pledges.</p>}
      </div>

      {totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between">
          <p className="text-sm text-stone-500">{data?.total ?? 0} pledges</p>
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

function PledgeCard({ pledge: p, onChange }: { pledge: PledgeDto; onChange: () => void }) {
  const [notes, setNotes] = useState(p.adminNotes ?? "");
  const [busy, setBusy] = useState(false);
  const notesChanged = notes !== (p.adminNotes ?? "");

  async function save(data: { status?: PledgeStatus; adminNotes?: string | null }) {
    setBusy(true);
    try {
      await pledgesApi.update(p.id, data);
      onChange();
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!confirm(`Delete the pledge from ${p.name}? This cannot be undone.`)) return;
    setBusy(true);
    try {
      await pledgesApi.remove(p.id);
      onChange();
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className="p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-lg font-semibold text-stone-900">{formatCurrency(p.amount, p.currency)}</p>
            <span className="text-sm text-stone-500">· {p.frequency}</span>
            <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${BADGE[p.status]}`}>{LABEL[p.status]}</span>
          </div>
          <p className="mt-1 text-sm text-stone-700">
            {p.name} · <a href={`mailto:${p.email}`} className="underline">{p.email}</a>
            {p.phone ? <> · <a href={`tel:${p.phone}`} className="underline">{p.phone}</a></> : null}
          </p>
          <p className="mt-1 text-xs text-stone-500">
            Pledged {formatDate(p.createdAt)}
            {p.paymentMethod ? ` · Prefers ${p.paymentMethod}` : ""}
            {p.expectedDate ? ` · Expects to pay ${formatDate(p.expectedDate)}` : ""}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-40">
            <Select
              aria-label="Status"
              value={p.status}
              disabled={busy}
              onChange={(e) => save({ status: e.target.value as PledgeStatus })}
            >
              {STATUSES.map((s) => <option key={s} value={s}>{LABEL[s]}</option>)}
            </Select>
          </div>
          <Button size="sm" variant="danger" disabled={busy} onClick={remove}>Delete</Button>
        </div>
      </div>

      {p.message && <p className="mt-3 whitespace-pre-wrap rounded-lg bg-stone-50 p-3 text-sm text-stone-700">{p.message}</p>}

      <div className="mt-3">
        <Textarea
          rows={2}
          placeholder="Internal notes (e.g. called on 12 Dec, will pay end of month)"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
        {notesChanged && (
          <div className="mt-2 flex gap-2">
            <Button size="sm" disabled={busy} onClick={() => save({ adminNotes: notes.trim() || null })}>Save notes</Button>
            <Button size="sm" variant="outline" disabled={busy} onClick={() => setNotes(p.adminNotes ?? "")}>Discard</Button>
          </div>
        )}
      </div>
    </Card>
  );
}
