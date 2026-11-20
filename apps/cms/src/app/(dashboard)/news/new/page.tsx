"use client";

import { useEffect, useState } from "react";
import { newsApi } from "@/lib/admin-api";
import { EntityForm, type FieldDef } from "@/components/admin/entity-form";

const FIELDS: FieldDef[] = [
  { name: "title", label: "Title", required: true },
  { name: "slug", label: "Slug", hint: "Leave blank to auto-generate" },
  { name: "summary", label: "Summary", type: "textarea", rows: 3 },
  { name: "body", label: "Body (HTML)", type: "textarea", rows: 12, required: true },
  { name: "status", label: "Status", type: "select", options: [
    { value: "DRAFT", label: "Draft" }, { value: "REVIEW", label: "Review" },
    { value: "PUBLISHED", label: "Published" }, { value: "SCHEDULED", label: "Scheduled" },
    { value: "ARCHIVED", label: "Archived" }] },
  { name: "isFeatured", label: "Featured", type: "checkbox" },
  { name: "publishedAt", label: "Published at", type: "datetime-local" },
  { name: "scheduledAt", label: "Scheduled at", type: "datetime-local" },
  { name: "tags", label: "Tags", hint: "Comma-separated" },
  { name: "seoTitle", label: "SEO title" },
  { name: "seoDescription", label: "SEO description", type: "textarea", rows: 2 },
];

export default function NewNewsPage() {
  const [cats, setCats] = useState<any[]>([]);
  useEffect(() => { newsApi.categories().then(setCats).catch(() => {}); }, []);
  const fields: FieldDef[] = [
    ...FIELDS.slice(0, 5),
    { name: "categoryId", label: "Category", type: "select", options: cats.map((c) => ({ value: c.id, label: c.name })) },
    ...FIELDS.slice(5),
  ];
  return <EntityForm title="New News Article" fields={fields} backHref="/news"
    onSubmit={(d) => newsApi.create({ ...d, slug: d.slug || undefined })} />;
}
