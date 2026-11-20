"use client";

import { useEffect, useState } from "react";
import { programsApi } from "@/lib/admin-api";
import { EntityForm, type FieldDef } from "@/components/admin/entity-form";

const FIELDS: FieldDef[] = [
  { name: "title", label: "Title", required: true },
  { name: "slug", label: "Slug" },
  { name: "shortDescription", label: "Short description", type: "textarea", rows: 2 },
  { name: "description", label: "Full description", type: "textarea", rows: 8 },
  { name: "category", label: "Category" },
  { name: "isActive", label: "Active", type: "checkbox" },
  { name: "displayOrder", label: "Display order", type: "number" },
  { name: "seoTitle", label: "SEO title" },
  { name: "seoDescription", label: "SEO description", type: "textarea", rows: 2 },
];

export default function EditProgramPage({ params }: { params: Promise<{ id: string }> }) {
  const [id, setId] = useState("");
  const [initial, setInitial] = useState<any>(null);
  useEffect(() => {
    params.then((p) => {
      setId(p.id);
      programsApi.get(p.id).then(setInitial).catch(() => {});
    });
  }, [params]);
  if (!id || !initial) return <p className="text-stone-500">Loading…</p>;
  return <EntityForm title={`Edit: ${initial.title}`} fields={FIELDS} initial={initial}
    backHref="/programs" onSubmit={(d) => programsApi.update(id, d)} />;
}
