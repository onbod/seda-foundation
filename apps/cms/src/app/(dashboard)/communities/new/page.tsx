"use client";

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

export default function NewCommunityPage() {
  return <EntityForm title="New Community" fields={FIELDS} backHref="/communities"
    onSubmit={(d) => communitiesApi.create(d)} />;
}
