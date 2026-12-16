"use client";

/**
 * Dashboard analytics: headline figures and charts for a chosen period, built from
 * the same API and chart components as the full Analytics page (/analytics).
 * Sections a role can't see (enquiries, pledges) are left out, not shown empty.
 */
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { BarChart3, ChevronRight, RefreshCw } from "lucide-react";
import {
  analyticsApi, bucketLabel, fmtDuration, fmtNum, pctChange, presetRange, titleCase, SOURCE_LABELS,
  type Enquiries, type Fundraising, type Overview, type Traffic,
} from "@/lib/analytics-api";
import {
  BarList, ChartCard, ColumnChart, Distribution, KpiCard, Legend, SERIES, TimeChart, PREVIOUS_COLOR,
} from "@/components/analytics/charts";
import { hasRole } from "@/lib/site";

const ENQ = ["SUPER_ADMIN", "ADMIN", "STAFF"];
const FIN = ["SUPER_ADMIN", "ADMIN", "STAFF"];
const VIEW = ["SUPER_ADMIN", "ADMIN", "STAFF"];

const RANGES = [
  { value: "7d", label: "Last 7 days" },
  { value: "30d", label: "Last 30 days" },
  { value: "90d", label: "Last 90 days" },
] as const;
type Range = (typeof RANGES)[number]["value"];

const card = "rounded-2xl border border-seda-grey bg-white shadow-[0_1px_3px_rgba(3,39,30,0.06)]";

/** "SL" → "Sierra Leone"; anything that isn't a country code is shown as given. */
const regionNames = typeof Intl !== "undefined" && "DisplayNames" in Intl ? new Intl.DisplayNames(["en"], { type: "region" }) : null;
function countryName(code: string) {
  if (!/^[A-Za-z]{2}$/.test(code)) return code;
  try {
    return regionNames?.of(code.toUpperCase()) ?? code;
  } catch {
    return code;
  }
}

type Data = { overview: Overview; traffic: Traffic; enquiries: Enquiries | null; funds: Fundraising | null };

export function DashboardAnalytics({ roles }: { roles: string[] }) {
  const canView = hasRole(roles, VIEW);
  const seeEnq = hasRole(roles, ENQ);
  const seeFin = hasRole(roles, FIN);
  const [range, setRange] = useState<Range>("30d");
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    if (!canView) return;
    setError("");
    setData(null);
    // Always the latest figures, so a refresh shows visits recorded seconds ago.
    const q = { ...presetRange(range), fresh: 1 };
    Promise.all([
      analyticsApi.overview(q),
      analyticsApi.traffic(q),
      seeEnq ? analyticsApi.enquiries(q) : Promise.resolve(null),
      seeFin ? analyticsApi.fundraising(q) : Promise.resolve(null),
    ])
      .then(([overview, traffic, enquiries, funds]) => setData({ overview, traffic, enquiries, funds }))
      .catch(() => setError("Analytics couldn't be loaded right now."));
  }, [range, canView, seeEnq, seeFin]);
  useEffect(load, [load]);

  if (!canView) return null;

  const header = (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 id="analytics-title" className="flex items-center gap-2 font-serif text-xl font-bold text-seda-forest">
          <BarChart3 className="h-5 w-5" /> Website Analytics
        </h2>
        <p className="mt-0.5 text-sm text-stone-600">Visits to sedaafricafoundation.org, with changes against the previous period.</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <label className="sr-only" htmlFor="dash-range">Period</label>
        <select id="dash-range" value={range} onChange={(e) => setRange(e.target.value as Range)}
          className="rounded-xl border border-seda-grey bg-white px-3 py-2 text-sm font-medium text-seda-dark focus:border-seda-green focus:outline-none focus:ring-2 focus:ring-seda-green/20">
          {RANGES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
        </select>
        <Link href="/analytics" className="inline-flex items-center gap-1 rounded-xl border border-seda-grey bg-white px-3 py-2 text-sm font-semibold text-seda-forest hover:bg-seda-off">
          Full analytics <ChevronRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );

  if (error) {
    return (
      <section aria-labelledby="analytics-title" className="space-y-4">
        {header}
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-900">
          <span>{error}</span>
          <button type="button" onClick={load} className="inline-flex items-center gap-2 rounded-lg border border-amber-300 bg-white px-3 py-1.5 font-semibold hover:bg-amber-100">
            <RefreshCw className="h-4 w-4" /> Try again
          </button>
        </div>
      </section>
    );
  }

  if (!data) {
    return (
      <section aria-labelledby="analytics-title" aria-busy="true" className="space-y-4">
        {header}
        <div className="grid grid-cols-1 gap-3 min-[380px]:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((i) => <div key={i} className={`${card} h-28 animate-pulse`} />)}
        </div>
        <div className="grid gap-4 xl:grid-cols-3">
          <div className={`${card} h-72 animate-pulse xl:col-span-2`} />
          <div className={`${card} h-72 animate-pulse`} />
        </div>
      </section>
    );
  }

  const { overview: o, traffic: t, enquiries: e, funds: f } = data;
  const unit = o.range.unit;
  const labels = o.series.map((p) => bucketLabel(p.bucket, unit));
  const longLabels = o.series.map((p) => bucketLabel(p.bucket, unit, true));
  const prevSeries = t.previousSeries;
  const noVisits = o.traffic.pageViews === 0;
  const enqNow = o.enquiries?.current.total ?? null;
  const enqPrev = o.enquiries?.previous.total ?? null;

  return (
    <section aria-labelledby="analytics-title" className="space-y-4">
      {header}

      <div className="grid grid-cols-1 gap-3 min-[380px]:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Visits" value={fmtNum(o.traffic.pageViews)} definition="Every time a website page is opened, including refreshes and repeat visits by the same person."
          change={pctChange(o.traffic.pageViews, o.previousTraffic.pageViews)} previous={fmtNum(o.previousTraffic.pageViews)} href="/analytics?tab=traffic" />
        <KpiCard label="Engagement rate" value={o.traffic.engagementRate == null ? "Not available" : `${o.traffic.engagementRate}%`} definition="Share of browsing sessions that lasted at least 10 seconds or opened 2 or more pages."
          change={pctChange(o.traffic.engagementRate, o.previousTraffic.engagementRate)} previous={o.previousTraffic.engagementRate == null ? null : `${o.previousTraffic.engagementRate}%`} href="/analytics?tab=traffic" />
        <KpiCard label="Average visit" value={fmtDuration(o.traffic.avgSessionMs)} definition="How long a visit lasts on average, from first to last page."
          change={pctChange(o.traffic.avgSessionMs, o.previousTraffic.avgSessionMs)} previous={fmtDuration(o.previousTraffic.avgSessionMs)} />
        {enqNow !== null ? (
          <KpiCard label="Enquiries" value={fmtNum(enqNow)} definition="Messages received through the website contact form."
            change={pctChange(enqNow, enqPrev)} previous={fmtNum(enqPrev)} href="/contact" />
        ) : (
          <KpiCard label="Published articles" value={fmtNum(o.content.newsPublished)} definition="News articles live on the website."
            note={`${fmtNum(o.content.newsPublishedInPeriod)} published in this period`} href="/news" />
        )}
      </div>

      {noVisits && (
        <p className="rounded-xl bg-seda-off px-4 py-3 text-sm text-stone-600">
          No website visits were recorded in this period yet. Visits are counted from when the tracking went live, so the charts fill in as people use the site.
        </p>
      )}

      <div className="grid gap-4 xl:grid-cols-3">
        <ChartCard
          className="xl:col-span-2"
          title="Website traffic"
          description="Visits (every page load, including refreshes) over time, with the previous period for comparison."
          table={{ columns: ["Period", "Visits"], rows: o.series.map((p, i) => [longLabels[i], p.views]) }}
        >
          <Legend items={[
            { label: "Visits", color: SERIES[0]! },
            { label: "Visits, previous period", color: PREVIOUS_COLOR, dashed: true },
          ]} />
          <TimeChart
            labels={labels}
            longLabels={longLabels}
            height={260}
            series={[
              { name: "Visits", color: SERIES[0]!, values: o.series.map((p) => p.views), area: true },
              ...(prevSeries.length === o.series.length
                ? [{ name: "Visits, previous period", color: PREVIOUS_COLOR, values: prevSeries.map((p) => p.views), dashed: true }]
                : []),
            ]}
          />
        </ChartCard>

        <ChartCard title="Traffic sources" description="Where visitors came from."
          table={{ columns: ["Source", "Visits"], rows: t.sources.map((s) => [SOURCE_LABELS[s.key] ?? titleCase(s.key), s.sessions]) }}>
          <Distribution items={t.sources.map((s) => ({ label: SOURCE_LABELS[s.key] ?? titleCase(s.key), value: s.sessions }))} />
        </ChartCard>
      </div>

      <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
        <ChartCard title="Most visited pages" description="Pages people arrived on most often."
          table={{ columns: ["Page", "Visits"], rows: t.landingPages.slice(0, 8).map((p) => [p.title || p.key, p.sessions]) }}>
          <BarList items={t.landingPages.slice(0, 6).map((p) => ({ label: p.title || p.key, sub: p.key, value: p.sessions }))} />
        </ChartCard>

        <ChartCard title="Devices" description="What visitors used to view the website."
          table={{ columns: ["Device", "Visits"], rows: t.devices.map((d) => [titleCase(d.key), d.sessions]) }}>
          <Distribution items={t.devices.map((d) => ({ label: titleCase(d.key), value: d.sessions }))} />
        </ChartCard>

        <ChartCard title="Visitors by country" description="Where visitors are located."
          table={{ columns: ["Country", "Visits"], rows: t.countries.map((c) => [countryName(c.key), c.sessions]) }}>
          <BarList color={SERIES[2]!} items={t.countries.slice(0, 6).map((c) => ({ label: countryName(c.key), value: c.sessions }))} />
        </ChartCard>
      </div>

      {(e || f) && (
        <div className="grid gap-4 lg:grid-cols-2">
          {e && (
            <ChartCard title="Enquiries received" description="Messages from the website contact form over time."
              table={{ columns: ["Period", "Enquiries"], rows: e.series.map((p) => [bucketLabel(p.bucket, e.unit, true), p.count]) }}>
              <ColumnChart
                name="Enquiries"
                color={SERIES[3]!}
                labels={e.series.map((p) => bucketLabel(p.bucket, e.unit))}
                longLabels={e.series.map((p) => bucketLabel(p.bucket, e.unit, true))}
                values={e.series.map((p) => p.count)}
              />
            </ChartCard>
          )}
          {f && (
            <ChartCard title="Pledges by status" description="Pledges made in this period and where they stand."
              table={{ columns: ["Status", "Pledges"], rows: f.byStatus.map((s) => [titleCase(s.key), s.count]) }}>
              <Distribution items={f.byStatus.map((s) => ({ label: s.key === "NEW" ? "Pending" : titleCase(s.key), value: s.count }))}
                empty="No pledges in this period." />
              {f.values.length > 0 && (
                <dl className="mt-4 grid gap-2 border-t border-seda-grey pt-3 text-sm sm:grid-cols-3">
                  {f.values.map((v) => (
                    <div key={v.currency} className="contents">
                      <div><dt className="text-stone-500">Pledged ({v.currency})</dt><dd className="font-semibold text-seda-dark">{fmtNum(v.pledged)}</dd></div>
                      <div><dt className="text-stone-500">Received</dt><dd className="font-semibold text-seda-green">{fmtNum(v.fulfilled)}</dd></div>
                      <div><dt className="text-stone-500">Outstanding</dt><dd className="font-semibold text-amber-700">{fmtNum(v.outstanding)}</dd></div>
                    </div>
                  ))}
                </dl>
              )}
            </ChartCard>
          )}
        </div>
      )}
    </section>
  );
}
