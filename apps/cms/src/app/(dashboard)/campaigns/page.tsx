"use client";

import { campaignsApi } from "@/lib/admin-api";
import { CrudList, StatusBadge, formatDate } from "@/components/admin/crud-list";
import { formatCurrency } from "@/lib/format";
import { Select } from "@/components/admin/ui";
import { useState } from "react";

export default function CampaignsPage() {
  const [status, setStatus] = useState("");
  return (
    <CrudList
      title="Campaigns"
      description="Manage fundraising campaigns."
      newHref="/campaigns/new"
      rowHref={(r: any) => `/campaigns/${r.id}`}
      fetcher={(p) => campaignsApi.list({ ...p, status: status || undefined })}
      filters={
        <Select value={status} onChange={(e) => setStatus(e.target.value)} className="w-40">
          <option value="">All statuses</option>
          {["DRAFT", "ACTIVE", "PAUSED", "COMPLETED", "ARCHIVED"].map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </Select>
      }
      columns={[
        { key: "name", label: "Name", render: (r: any) => <span className="font-medium">{r.name}</span> },
        { key: "status", label: "Status", render: (r: any) => <StatusBadge status={r.status} /> },
        { key: "goalAmount", label: "Goal", render: (r: any) => formatCurrency(r.goalAmount ?? 0, r.currency) },
        { key: "raisedAmount", label: "Raised", render: (r: any) => formatCurrency(r.raisedAmount ?? 0, r.currency) },
        { key: "supporterCount", label: "Supporters" },
        { key: "endDate", label: "Ends", render: (r: any) => formatDate(r.endDate) || "—" },
      ]}
    />
  );
}
