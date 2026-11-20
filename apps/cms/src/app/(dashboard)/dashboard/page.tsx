"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { reportsApi, storiesApi, newsApi, campaignsApi } from "@/lib/admin-api";
import { PageHeader, StatCard } from "@/components/admin/page-header";
import { StatusBadge } from "@/components/admin/page-header";
import { formatCurrency, formatDate } from "@/lib/format";

interface Summary {
  totals?: Record<string, unknown>;
  campaigns?: any[];
}

export default function DashboardPage() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [recent, setRecent] = useState<any[]>([]);
  const [counts, setCounts] = useState({ stories: 0, news: 0, campaigns: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      reportsApi.summary().catch(() => null),
      donationsRecent(),
      storiesApi.list({ pageSize: 1 }).catch(() => null),
      newsApi.list({ pageSize: 1 }).catch(() => null),
      campaignsApi.list({ pageSize: 1 }).catch(() => null),
    ]).then(([s, d, st, n, c]) => {
      setSummary(s);
      setRecent(d ?? []);
      setCounts({
        stories: st?.total ?? 0,
        news: n?.total ?? 0,
        campaigns: c?.total ?? 0,
      });
      setLoading(false);
    });
  }, []);

  const t = (summary?.totals ?? {}) as Record<string, string | number>;

  return (
    <div>
      <PageHeader title="Dashboard" description="Overview of donations, content and campaigns." />
      {loading ? (
        <p className="text-sm text-stone-500">Loading…</p>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Total raised" value={formatCurrency(Number(t.total_raised ?? 0))} />
            <StatCard label="This month" value={formatCurrency(Number(t.this_month ?? 0))} />
            <StatCard label="Today" value={formatCurrency(Number(t.today ?? 0))} />
            <StatCard label="Successful donations" value={Number(t.successful_count ?? 0)} />
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <StatCard label="Published stories" value={counts.stories} />
            <StatCard label="Published news" value={counts.news} />
            <StatCard label="Campaigns" value={counts.campaigns} />
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            <div className="rounded-lg border border-stone-200 bg-white">
              <div className="border-b border-stone-200 px-5 py-4">
                <h2 className="font-semibold text-stone-900">Recent donations</h2>
              </div>
              <div className="divide-y divide-stone-100">
                {recent.length === 0 && <p className="px-5 py-6 text-sm text-stone-500">No donations yet.</p>}
                {recent.slice(0, 8).map((d) => (
                  <Link key={d.id} href={`/donations/${d.id}`} className="flex items-center justify-between px-5 py-3 hover:bg-stone-50">
                    <div>
                      <p className="text-sm font-medium text-stone-800">{d.reference}</p>
                      <p className="text-xs text-stone-500">{formatDate(d.createdAt)} · {d.campaignName ?? "General"}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold">{formatCurrency(d.amount, d.currency)}</p>
                      <StatusBadge status={d.status} />
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            <div className="rounded-lg border border-stone-200 bg-white">
              <div className="border-b border-stone-200 px-5 py-4">
                <h2 className="font-semibold text-stone-900">Campaign performance</h2>
              </div>
              <div className="divide-y divide-stone-100">
                {(summary?.campaigns ?? []).length === 0 && <p className="px-5 py-6 text-sm text-stone-500">No campaigns yet.</p>}
                {(summary?.campaigns ?? []).slice(0, 8).map((c: any) => {
                  const pct = c.goal_amount && Number(c.goal_amount) > 0
                    ? Math.min(100, Math.round((Number(c.raised) / Number(c.goal_amount)) * 100))
                    : 0;
                  return (
                    <Link key={c.id} href={`/campaigns/${c.id}`} className="block px-5 py-3 hover:bg-stone-50">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-stone-800">{c.name}</p>
                        <StatusBadge status={c.status} />
                      </div>
                      <div className="mt-2 flex items-center gap-3">
                        <div className="h-2 flex-1 rounded-full bg-stone-200">
                          <div className="h-full rounded-full bg-dbc-green-600" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="text-xs text-stone-500">{pct}%</span>
                      </div>
                      <p className="mt-1 text-xs text-stone-500">
                        {formatCurrency(c.raised ?? 0, c.currency)} of {formatCurrency(c.goal_amount ?? 0, c.currency)} · {c.supporters ?? 0} supporters
                      </p>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

async function donationsRecent() {
  try {
    const { donationsApi } = await import("@/lib/admin-api");
    const res = await donationsApi.list({ pageSize: 8 });
    return res.items;
  } catch {
    return [];
  }
}
