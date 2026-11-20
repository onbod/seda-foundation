"use client";

import { partnersApi } from "@/lib/admin-api";
import { CrudList } from "@/components/admin/crud-list";
import { StatusBadge } from "@/components/admin/page-header";

export default function PartnersPage() {
  return (
    <CrudList
      title="Partners"
      description="Manage partner organisations."
      newHref="/partners/new" editBase="/partners"
      onDelete={partnersApi.remove}
      fetcher={(p) => partnersApi.list(p)}
      columns={[
        { key: "name", label: "Name", render: (r: any) => <span className="font-medium">{r.name}</span> },
        { key: "partnershipType", label: "Type", render: (r: any) => r.partnershipType ?? "—" },
        { key: "website", label: "Website", render: (r: any) => r.website ? <a href={r.website} target="_blank" rel="noreferrer" className="text-dbc-green-700 hover:underline">Link</a> : "—" },
        { key: "isActive", label: "Active", render: (r: any) => <StatusBadge status={r.isActive ? "ACTIVE" : "ARCHIVED"} /> },
      ]}
    />
  );
}
