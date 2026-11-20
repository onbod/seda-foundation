"use client";

import { useEffect, useState } from "react";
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

export default function EditPartnerPage({ params }: { params: Promise<{ id: string }> }) {
  const [id, setId] = useState("");
  const [initial, setInitial] = useState<any>(null);
  useEffect(() => {
    params.then((p) => {
      setId(p.id);
      partnersApi.get(p.id).then(setInitial).catch(() => {});
    });
  }, [params]);
  if (!id || !initial) return <p className="text-stone-500">Loading…</p>;
  return <EntityForm title={`Edit: ${initial.name}`} fields={FIELDS} initial={initial}
    backHref="/partners" onSubmit={(d) => partnersApi.update(id, d)} />;
}
