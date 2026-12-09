"use client";

import { useCallback, useEffect, useState } from "react";
import type { AdminNewsCommentDto, NewsCommentStatus } from "@dbc/types";
import { commentsApi } from "@/lib/admin-api";
import { PageHeader } from "@/components/admin/page-header";
import { Button, Card } from "@/components/admin/ui";
import { formatDate } from "@/lib/format";

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/+$/, "");

const TABS: { status: NewsCommentStatus; label: string }[] = [
  { status: "PENDING", label: "Awaiting approval" },
  { status: "APPROVED", label: "Approved" },
  { status: "REJECTED", label: "Rejected" },
];

/** Moderation queue for visitor comments on news articles. Only approved comments appear on the website. */
export default function NewsCommentsPage() {
  const [status, setStatus] = useState<NewsCommentStatus>("PENDING");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<{ items: AdminNewsCommentDto[]; total: number; pendingCount: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const pageSize = 20;

  const load = useCallback(async () => {
    try {
      setError(null);
      setData(await commentsApi.list({ status, page, pageSize }));
    } catch {
      setError("Couldn't load comments. Please try again.");
    }
  }, [status, page]);

  useEffect(() => {
    load();
  }, [load]);

  async function act(id: string, fn: () => Promise<unknown>) {
    setBusy(id);
    try {
      await fn();
      await load();
    } catch {
      setError("That action didn't go through. Please try again.");
    } finally {
      setBusy(null);
    }
  }

  const totalPages = Math.max(1, Math.ceil((data?.total ?? 0) / pageSize));

  return (
    <div>
      <PageHeader
        title="Comments"
        description="Visitor comments on news articles. Comments appear on the website only after you approve them."
      />

      <div className="mb-5 flex flex-wrap gap-2" role="tablist" aria-label="Comment status">
        {TABS.map((t) => (
          <Button
            key={t.status}
            role="tab"
            aria-selected={status === t.status}
            size="sm"
            variant={status === t.status ? "default" : "outline"}
            onClick={() => {
              setStatus(t.status);
              setPage(1);
            }}
          >
            {t.label}
            {t.status === "PENDING" && data && data.pendingCount > 0 ? ` (${data.pendingCount})` : ""}
          </Button>
        ))}
      </div>

      {error && <p className="mb-4 text-sm text-red-700" role="alert">{error}</p>}

      <div className="space-y-4">
        {(data?.items ?? []).map((c) => (
          <Card key={c.id} className="p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-semibold text-stone-900">{c.name}</p>
                <p className="mt-0.5 text-sm text-stone-600">
                  {c.email || "No email given"} · {formatDate(c.createdAt)}
                </p>
                <p className="mt-1 text-sm text-stone-600">
                  On{" "}
                  <a href={`${SITE_URL}/news/${c.articleSlug}`} target="_blank" rel="noopener noreferrer" className="font-medium text-emerald-700 underline underline-offset-2">
                    {c.articleTitle}
                  </a>
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {c.status !== "APPROVED" && (
                  <Button size="sm" disabled={busy === c.id} onClick={() => act(c.id, () => commentsApi.moderate(c.id, "APPROVED"))}>
                    Approve
                  </Button>
                )}
                {c.status !== "REJECTED" && (
                  <Button size="sm" variant="outline" disabled={busy === c.id} onClick={() => act(c.id, () => commentsApi.moderate(c.id, "REJECTED"))}>
                    {c.status === "APPROVED" ? "Hide" : "Reject"}
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="danger"
                  disabled={busy === c.id}
                  onClick={() => {
                    if (window.confirm("Delete this comment permanently?")) act(c.id, () => commentsApi.remove(c.id));
                  }}
                >
                  Delete
                </Button>
              </div>
            </div>
            <p className="mt-3 whitespace-pre-wrap text-sm text-stone-700">{c.body}</p>
          </Card>
        ))}
        {data && data.items.length === 0 && (
          <p className="text-sm text-stone-500">
            {status === "PENDING" ? "No comments are waiting for approval." : "No comments here."}
          </p>
        )}
      </div>

      {totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between">
          <p className="text-sm text-stone-500">{data?.total ?? 0} comments</p>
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
