"use client";

import { partnersApi } from "@/lib/admin-api";
import { EntityForm, type FieldDef } from "@/components/admin/entity-form";

const FIELDS: FieldDef[] = [
  { name: "name", label: "Partner name", required: true },
  { name: "website", label: "Website", type: "url" },
  { name: "description", label: "Description", type: "textarea", rows: 4 },
  { name: "partnershipType", label: "Type", type: "select", options: [
    { value: "NGO", label: "NGO" }, { value: "CLINIC", label: "Clinic" },
    { value: "SCHOOL", label: "School" }, { value: "COMMUNITY", label: "Community" },
    { value: "CORPORATE", label: "Corporate" }, { value: "OTHER", label: "Other" }] },
  { name: "isActive", label: "Active", type: "checkbox" },
  { name: "displayOrder", label: "Display order", type: "number" },
];

export default function NewPartnerPage() {
  return <EntityForm title="New Partner" fields={FIELDS} backHref="/partners"
    onSubmit={(d) => partnersApi.create(d)} />;
}
