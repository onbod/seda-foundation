"use client";

import { campaignsApi } from "@/lib/admin-api";
import { EntityForm, type FieldDef } from "@/components/admin/entity-form";

const FIELDS: FieldDef[] = [
  { name: "name", label: "Campaign name", required: true },
  { name: "slug", label: "Slug", hint: "Leave blank to auto-generate" },
  { name: "shortDescription", label: "Short description", type: "textarea", rows: 2 },
  { name: "description", label: "Full description", type: "textarea", rows: 8 },
  { name: "goalAmount", label: "Fundraising goal", required: true, hint: "e.g. 5000" },
  { name: "currency", label: "Currency", required: true, hint: "ISO code, e.g. SLE" },
  { name: "suggestedAmounts", label: "Suggested amounts", hint: "Comma-separated, e.g. 10, 25, 50" },
  { name: "status", label: "Status", type: "select", options: [
    { value: "DRAFT", label: "Draft" }, { value: "ACTIVE", label: "Active" },
    { value: "PAUSED", label: "Paused" }, { value: "COMPLETED", label: "Completed" },
    { value: "ARCHIVED", label: "Archived" }] },
  { name: "isFeatured", label: "Featured", type: "checkbox" },
  { name: "startDate", label: "Start date", type: "datetime-local" },
  { name: "endDate", label: "End date", type: "datetime-local" },
  { name: "seoTitle", label: "SEO title" },
  { name: "seoDescription", label: "SEO description", type: "textarea", rows: 2 },
];

export default function NewCampaignPage() {
  return <EntityForm title="New Campaign" fields={FIELDS} backHref="/campaigns"
    onSubmit={(d) => campaignsApi.create({
      ...d,
      slug: d.slug || undefined,
      suggestedAmounts: String(d.suggestedAmounts ?? "").split(",").map((s: string) => Number(s.trim())).filter(Boolean),
    })} />;
}
