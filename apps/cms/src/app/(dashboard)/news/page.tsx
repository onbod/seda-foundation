"use client";

import { newsApi } from "@/lib/admin-api";
import { CrudList, StatusBadge, formatDate } from "@/components/admin/crud-list";
import { Select } from "@/components/admin/ui";
import { useState } from "react";

export default function NewsPage() {
  const [status, setStatus] = useState("");
  return (
    <CrudList
      title="News"
      description="Manage news articles and announcements."
      newHref="/news/new"
      editBase="/news"
      onDelete={newsApi.remove}
      fetcher={(p) => newsApi.list({ ...p, status: status || undefined })}
      filters={
        <Select value={status} onChange={(e) => setStatus(e.target.value)} className="w-40">
          <option value="">All statuses</option>
          <option value="DRAFT">Draft</option>
          <option value="REVIEW">Review</option>
          <option value="PUBLISHED">Published</option>
          <option value="SCHEDULED">Scheduled</option>
          <option value="ARCHIVED">Archived</option>
        </Select>
      }
      columns={[
        { key: "title", label: "Title", render: (r: any) => <span className="font-medium">{r.title}</span> },
        { key: "slug", label: "Slug" },
        { key: "status", label: "Status", render: (r: any) => <StatusBadge status={r.status} /> },
        { key: "authorName", label: "Author", render: (r: any) => r.authorName ?? "—" },
        { key: "publishedAt", label: "Published", render: (r: any) => formatDate(r.publishedAt) || "—" },
      ]}
    />
  );
}
