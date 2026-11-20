"use client";

import { programsApi } from "@/lib/admin-api";
import { EntityForm, type FieldDef } from "@/components/admin/entity-form";

const FIELDS: FieldDef[] = [
  { name: "title", label: "Title", required: true },
  { name: "slug", label: "Slug", hint: "Leave blank to auto-generate" },
  { name: "shortDescription", label: "Short description", type: "textarea", rows: 2 },
  { name: "description", label: "Full description", type: "textarea", rows: 8 },
  { name: "category", label: "Category" },
  { name: "isActive", label: "Active", type: "checkbox" },
  { name: "displayOrder", label: "Display order", type: "number" },
  { name: "seoTitle", label: "SEO title" },
  { name: "seoDescription", label: "SEO description", type: "textarea", rows: 2 },
];

export default function NewProgramPage() {
  return <EntityForm title="New Programme" fields={FIELDS} backHref="/programs"
    onSubmit={(d) => programsApi.create({ ...d, slug: d.slug || undefined })} />;
}
