"use client";

import { useEffect, useState } from "react";
import { newsApi } from "@/lib/admin-api";
import { EntityForm, type FieldDef } from "@/components/admin/entity-form";

const FIELDS: FieldDef[] = [
  { name: "title", label: "Title", required: true },
  { name: "slug", label: "Slug" },
  { name: "summary", label: "Summary", type: "textarea", rows: 3, hint: "One or two sentences shown under the headline and on previews." },
  { name: "body", label: "Body (HTML)", type: "textarea", rows: 12, required: true,
    hint: "Use <h2>/<h3> for subheadings, <blockquote> for pull quotes, and <figure><img><figcaption> for captioned photos." },
  { name: "status", label: "Status", type: "select", options: [
    { value: "DRAFT", label: "Draft" }, { value: "REVIEW", label: "Review" },
    { value: "PUBLISHED", label: "Published" }, { value: "SCHEDULED", label: "Scheduled" },
    { value: "ARCHIVED", label: "Archived" }] },
  { name: "isFeatured", label: "Featured", type: "checkbox" },
  { name: "publishedAt", label: "Published at", type: "datetime-local" },
  { name: "scheduledAt", label: "Scheduled at", type: "datetime-local",
    hint: "Needed when Status is Scheduled. The article appears on the website automatically at this time." },
  { name: "tags", label: "Tags", hint: "Comma-separated" },
  { name: "seoTitle", label: "SEO title" },
  { name: "seoDescription", label: "SEO description", type: "textarea", rows: 2 },
  { name: "socialImageId", label: "Social sharing image", type: "media", previewField: "socialImageUrl",
    hint: "Optional. Used when the link is shared on social media; defaults to the featured image." },
];

export default function EditNewsPage({ params }: { params: Promise<{ id: string }> }) {
  const [id, setId] = useState("");
  const [initial, setInitial] = useState<any>(null);
  const [cats, setCats] = useState<any[]>([]);

  useEffect(() => {
    params.then((p) => {
      setId(p.id);
      newsApi.get(p.id).then(setInitial).catch(() => {});
    });
    newsApi.categories().then(setCats).catch(() => {});
  }, [params]);

  const fields: FieldDef[] = [
    ...FIELDS.slice(0, 5),
    {
      name: "categoryId", label: "Category", type: "select",
      options: cats.map((c) => ({ value: c.id, label: c.name })),
      hint: "Shown on the website and used for filtering.",
      createLabel: "New category",
      onCreateOption: async (name) => {
        const c = await newsApi.createCategory({ name });
        setCats((prev) => [...prev, c].sort((a, b) => a.name.localeCompare(b.name)));
        return { value: c.id, label: c.name };
      },
    },
    { name: "featuredImageId", label: "Featured image", type: "media", previewField: "featuredImageUrl",
      hint: "Shown at the top of the article and on previews. Alt text and caption come from the image's details on the Media page." },
    { name: "galleryImageIds", label: "Photo gallery", type: "gallery", previewField: "gallery",
      hint: "Optional extra photos, shown as thumbnails beside the featured image. Visitors can click one to view it large." },
    ...FIELDS.slice(5),
  ];

  if (!id || !initial) return <p className="text-stone-500">Loading…</p>;
  return <EntityForm quickActions={[{ label: "Save draft", set: { status: "DRAFT" } }, { label: "Publish article", set: { status: "PUBLISHED" }, primary: true }]} title={`Edit: ${initial.title}`} fields={fields} initial={initial}
    backHref="/news" onSubmit={(d) => newsApi.update(id, d)} />;
}
