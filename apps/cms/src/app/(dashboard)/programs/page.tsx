"use client";

import { programsApi } from "@/lib/admin-api";
import { CrudList } from "@/components/admin/crud-list";
import { StatusBadge } from "@/components/admin/page-header";

export default function ProgramsPage() {
  return (
    <CrudList
      title="Programmes"
      description="Manage SEDA's programme areas."
      newHref="/programs/new" editBase="/programs"
      onDelete={programsApi.remove}
      fetcher={(p) => programsApi.list(p)}
      columns={[
        { key: "title", label: "Title", render: (r: any) => <span className="font-medium">{r.title}</span> },
        { key: "slug", label: "Slug" },
        { key: "category", label: "Category", render: (r: any) => r.category ?? "—" },
        { key: "isActive", label: "Active", render: (r: any) => <StatusBadge status={r.isActive ? "ACTIVE" : "ARCHIVED"} /> },
        { key: "displayOrder", label: "Order" },
      ]}
    />
  );
}
