"use client";

import { useEffect, useState } from "react";
import { donationsApi } from "@/lib/admin-api";
import { PageHeader, StatusBadge, StatCard } from "@/components/admin/page-header";
import { formatCurrency, formatDate } from "@/lib/format";
import { Card } from "@/components/admin/ui";
import { describeDonationType } from "@dbc/types";

export default function DonationDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const [id, setId] = useState("");
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    params.then((p) => setId(p.id));
  }, [params]);

  useEffect(() => {
    if (!id) return;
    donationsApi.get(id).then(setData).catch((e) => setError(e.message));
  }, [id]);

  if (error) return <p className="text-red-600">{error}</p>;
  if (!data) return <p className="text-stone-500">Loading…</p>;

  return (
    <div>
      <PageHeader title={`Donation ${data.reference}`} description={formatDate(data.createdAt)} />
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-6 lg:col-span-2">
          <h2 className="mb-4 font-semibold text-stone-900">Details</h2>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
            <dt className="text-stone-500">Status</dt><dd><StatusBadge status={data.status} /></dd>
            <dt className="text-stone-500">Amount</dt><dd className="font-semibold">{formatCurrency(data.amount, data.currency)}</dd>
            <dt className="text-stone-500">Donor</dt><dd>{data.isAnonymous ? "Anonymous" : data.donorName ?? "—"}</dd>
            <dt className="text-stone-500">Email</dt><dd>{data.isAnonymous ? "—" : data.donorEmail ?? "—"}</dd>
            <dt className="text-stone-500">Phone</dt><dd>{data.isAnonymous ? "—" : data.donorPhone ?? "—"}</dd>
            <dt className="text-stone-500">Campaign</dt><dd>{data.campaignName ?? "General donation"}</dd>
            {!data.campaignName && <><dt className="text-stone-500">Given towards</dt><dd>{describeDonationType(data.donationType, data.supportArea)}</dd></>}
            {data.message && <><dt className="text-stone-500">Message</dt><dd className="col-span-1">{data.message}</dd></>}
          </dl>
        </Card>
        <div>
          <h2 className="mb-4 font-semibold text-stone-900">Payments</h2>
          <div className="space-y-3">
            {(data.payments ?? []).map((p: any) => (
              <Card key={p.id} className="p-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-stone-500">{p.providerReference ?? p.id.slice(0, 8)}</span>
                  <StatusBadge status={p.status} />
                </div>
                <p className="mt-2 text-sm text-stone-600">
                  {formatCurrency(p.amount, p.currency)} · {p.method ?? p.provider}
                </p>
                {p.failureReason && <p className="mt-1 text-xs text-red-600">{p.failureReason}</p>}
                <p className="mt-1 text-xs text-stone-400">{formatDate(p.createdAt)}</p>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
