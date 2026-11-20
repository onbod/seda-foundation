"use client";

import { useEffect, useState } from "react";
import { communitiesApi } from "@/lib/admin-api";
import { EntityForm, type FieldDef } from "@/components/admin/entity-form";

const FIELDS: FieldDef[] = [
  { name: "name", label: "Community name", required: true },
  { name: "district", label: "District", required: true },
  { name: "description", label: "Description", type: "textarea", rows: 5 },
  { name: "latitude", label: "Latitude", type: "number" },
  { name: "longitude", label: "Longitude", type: "number" },
  { name: "isActive", label: "Active", type: "checkbox" },
  { name: "displayOrder", label: "Display order", type: "number" },
];

export default function EditCommunityPage({ params }: { params: Promise<{ id: string }> }) {
  const [id, setId] = useState("");
  const [initial, setInitial] = useState<any>(null);
  useEffect(() => {
    params.then((p) => {
      setId(p.id);
      communitiesApi.get(p.id).then(setInitial).catch(() => {});
    });
  }, [params]);
  if (!id || !initial) return <p className="text-stone-500">Loading…</p>;
  return <EntityForm title={`Edit: ${initial.name}`} fields={FIELDS} initial={initial}
    backHref="/communities" onSubmit={(d) => communitiesApi.update(id, d)} />;
}
