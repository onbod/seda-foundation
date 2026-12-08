"use client";

import { storiesApi } from "@/lib/admin-api";
import { CrudList, StatusBadge, formatDate } from "@/components/admin/crud-list";
import { Select } from "@/components/admin/ui";
import { useState } from "react";

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/+$/, "");

export default function StoriesPage() {
  const [status, setStatus] = useState("");
  return (
    <CrudList
      title="Stories"
      description="Manage community stories and editorial content."
      newHref="/stories/new"
      editBase="/stories"
      onDelete={storiesApi.remove}
      onDuplicate={storiesApi.duplicate}
      fetcher={(p) => storiesApi.list({ ...p, status: status || undefined })}
      filters={
        <Select value={status} onChange={(e) => setStatus(e.target.value)} className="w-40">
          <option value="">All statuses</option>
          <option value="DRAFT">Draft</option>
          <option value="REVIEW">Review</option>
          <option value="PUBLISHED">Published</option>
          <option value="ARCHIVED">Archived</option>
        </Select>
      }
      columns={[
        { key: "title", label: "Title", render: (r: any) => <span className="font-medium">{r.title}</span> },
        { key: "slug", label: "Slug" },
        { key: "status", label: "Status", render: (r: any) => <StatusBadge status={r.status} /> },
        { key: "authorName", label: "Author", render: (r: any) => r.authorName ?? "—" },
        { key: "publishedAt", label: "Published", render: (r: any) => formatDate(r.publishedAt) || "—" },
        {
          key: "website", label: "Website",
          render: (r: any) =>
            r.status === "PUBLISHED" || (r.status === "SCHEDULED" && r.publishedAt && new Date(r.publishedAt) <= new Date()) ? (
              <a href={`${SITE_URL}/stories/${r.slug}`} target="_blank" rel="noopener noreferrer"
                className="text-sm font-medium text-dbc-green-700 hover:underline" onClick={(e) => e.stopPropagation()}>
                View<span className="sr-only"> {r.title} on the website (opens in a new tab)</span> ↗
              </a>
            ) : r.status === "SCHEDULED" ? <span className="text-xs text-stone-500">Goes live {formatDate(r.publishedAt)}</span>
              : <span className="text-xs text-stone-400">Not live</span>,
        },
      ]}
    />
  );
}
