"use client";

import { donationsApi } from "@/lib/admin-api";
import { CrudList, StatusBadge, formatDate } from "@/components/admin/crud-list";
import { formatCurrency } from "@/lib/format";
import { Select } from "@/components/admin/ui";
import { useState } from "react";
import { describeDonationType } from "@dbc/types";

const STATUSES = ["PENDING", "PROCESSING", "SUCCESSFUL", "FAILED", "CANCELLED", "REFUNDED"];

export default function DonationsPage() {
  const [status, setStatus] = useState("");
  const [currency, setCurrency] = useState("");
  return (
    <CrudList
      title="Donations"
      description="View and manage donations."
      rowHref={(r: any) => `/donations/${r.id}`}
      fetcher={(p) =>
        donationsApi.list({
          ...p,
          status: status || undefined,
          currency: currency || undefined,
        })
      }
      filters={
        <>
          <Select value={status} onChange={(e) => setStatus(e.target.value)} className="w-40">
            <option value="">All statuses</option>
            {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </Select>
          <Select value={currency} onChange={(e) => setCurrency(e.target.value)} className="w-28">
            <option value="">Currency</option>
            <option value="USD">USD</option>
            <option value="SLE">SLE</option>
            <option value="EUR">EUR</option>
            <option value="GBP">GBP</option>
          </Select>
        </>
      }
      columns={[
        { key: "reference", label: "Reference", render: (r: any) => <span className="font-mono text-xs">{r.reference}</span> },
        { key: "donorName", label: "Donor", render: (r: any) => r.isAnonymous ? "Anonymous" : (r.donorName ?? "—") },
        { key: "campaignName", label: "Campaign", render: (r: any) => r.campaignName ?? "General" },
        {
          key: "donationType",
          label: "Given towards",
          render: (r: any) => (r.campaignName ? "—" : describeDonationType(r.donationType, r.supportArea)),
        },
        { key: "amount", label: "Amount", render: (r: any) => formatCurrency(r.amount, r.currency) },
        { key: "status", label: "Status", render: (r: any) => <StatusBadge status={r.status} /> },
        { key: "createdAt", label: "Date", render: (r: any) => formatDate(r.createdAt) },
      ]}
    />
  );
}
