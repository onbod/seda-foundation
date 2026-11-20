"use client";

import { useEffect, useState } from "react";
import { reportsApi, donationsApi } from "@/lib/admin-api";
import { PageHeader, StatCard, StatusBadge } from "@/components/admin/page-header";
import { formatCurrency } from "@/lib/format";
import { Card } from "@/components/admin/ui";

export default function ReportsPage() {
  const [summary, setSummary] = useState<any>(null);
  const [series, setSeries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      reportsApi.summary().catch(() => null),
      reportsApi.timeseries(30).catch(() => []),
    ]).then(([s, ts]) => {
      setSummary(s);
      setSeries(Array.isArray(ts) ? ts : (ts as any)?.rows ?? []);
      setLoading(false);
    });
  }, []);

  const t = (summary?.totals ?? {}) as Record<string, string | number>;
  const maxVal = Math.max(1, ...series.map((d: any) => Number(d.total ?? 0)));

  return (
    <div>
      <PageHeader title="Reports" description="Donation analytics and trends." />
      {loading ? <p className="text-stone-500">Loading…</p> : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Total raised" value={formatCurrency(Number(t.total_raised ?? 0))} />
            <StatCard label="Today" value={formatCurrency(Number(t.today ?? 0))} />
            <StatCard label="This month" value={formatCurrency(Number(t.this_month ?? 0))} />
            <StatCard label="Successful" value={Number(t.successful_count ?? 0)} />
          </div>

          <Card className="mt-6 p-6">
            <h2 className="mb-4 font-semibold text-stone-900">Successful donations — last 30 days</h2>
            {series.length === 0 ? (
              <p className="text-sm text-stone-500">No data yet.</p>
            ) : (
              <div className="flex h-40 items-end gap-1">
                {series.map((d: any, i: number) => (
                  <div key={i} className="flex-1">
                    <div
                      className="w-full rounded-t bg-dbc-green-600"
                      style={{ height: `${Math.max(2, (Number(d.total) / maxVal) * 100)}%` }}
                      title={`${d.day}: ${formatCurrency(d.total)}`}
                    />
                  </div>
                ))}
              </div>
            )}
          </Card>

          {(summary?.campaigns ?? []).length > 0 && (
            <Card className="mt-6 overflow-hidden">
              <div className="border-b border-stone-200 px-6 py-4"><h2 className="font-semibold text-stone-900">By campaign</h2></div>
              <table className="w-full text-sm">
                <thead><tr className="border-b border-stone-100 text-left text-stone-500">
                  <th className="px-6 py-3">Campaign</th><th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3">Raised</th><th className="px-6 py-3">Goal</th><th className="px-6 py-3">Supporters</th>
                </tr></thead>
                <tbody className="divide-y divide-stone-100">
                  {summary.campaigns.map((c: any) => (
                    <tr key={c.id}>
                      <td className="px-6 py-3 font-medium">{c.name}</td>
                      <td className="px-6 py-3"><StatusBadge status={c.status} /></td>
                      <td className="px-6 py-3">{formatCurrency(c.raised, c.currency)}</td>
                      <td className="px-6 py-3">{formatCurrency(c.goal_amount, c.currency)}</td>
                      <td className="px-6 py-3">{c.supporters}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
