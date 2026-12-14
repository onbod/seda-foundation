"use client";

import { communitiesApi } from "@/lib/admin-api";
import { CrudList } from "@/components/admin/crud-list";
import { StatusBadge } from "@/components/admin/page-header";

export default function CommunitiesPage() {
  return (
    <CrudList
      title="Communities"
      description="Manage the communities where SEDA works."
      newHref="/communities/new" editBase="/communities"
      onDelete={communitiesApi.remove}
      fetcher={async () => {
        const res = await communitiesApi.list();
        return { items: res.items, total: res.items.length, page: 1, pageSize: 200, totalPages: 1 };
      }}
      columns={[
        { key: "name", label: "Name", render: (r: any) => <span className="font-medium">{r.name}</span> },
        { key: "district", label: "District" },
        { key: "isActive", label: "Active", render: (r: any) => <StatusBadge status={r.isActive ? "ACTIVE" : "ARCHIVED"} /> },
        { key: "displayOrder", label: "Order" },
      ]}
    />
  );
}
