"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { AlertTriangle, ExternalLink, Lightbulb, Loader2, RefreshCw } from "lucide-react";
import { card, FilterSelect, Pagination } from "@/components/admin/kit";
import { SITE_URL } from "@/lib/site";
import {
  analyticsApi, bucketLabel, fmtDuration, fmtNum, pctChange, titleCase, FOCUS_NAMES, SOURCE_LABELS,
  type AdminActivity, type Content, type Enquiries, type FocusAreas, type Fundraising, type News, type Overview, type Traffic,
} from "@/lib/analytics-api";
import { BarList, ChartCard, ColumnChart, DataTable, Distribution, EmptyState, KpiCard, KpiGrid, Legend, PREVIOUS_COLOR, SERIES, TimeChart } from "./charts";

export interface SectionProps {
  from: string;
  to: string;
  compare: boolean;
  /** Bumped by "Refresh" to bypass the server's short cache. */
  nonce: number;
  onLoaded?: (generatedAt: string) => void;
}

/** Loads one analytics endpoint for the current filters, with loading and error states. */
function useSection<T>(load: (p: Record<string, string | number | undefined>) => Promise<T>, p: SectionProps, extra: Record<string, string | number | undefined> = {}) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const key = JSON.stringify(extra);
  const run = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const d = await load({ from: p.from, to: p.to, fresh: p.nonce ? 1 : undefined, ...extra });
      setData(d);
      const gen = (d as { generatedAt?: string }).generatedAt;
      if (gen) p.onLoaded?.(gen);
    } catch (e) {
      setError(e instanceof Error ? e.message : "The figures couldn't be loaded.");
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p.from, p.to, p.nonce, key]);
  useEffect(() => {
    run();
  }, [run]);
  return { data, error, loading, retry: run };
}

function State({ loading, error, retry, hasData }: { loading: boolean; error: string; retry: () => void; hasData: boolean }) {
  if (error)
    return (
      <div role="alert" className={`${card} flex flex-col items-center gap-3 p-8 text-center`}>
        <AlertTriangle className="h-7 w-7 text-amber-500" aria-hidden="true" />
        <p className="text-sm text-seda-dark">{error}</p>
        <button onClick={retry} className="inline-flex items-center gap-1.5 rounded-xl border border-seda-grey px-3 py-1.5 text-sm font-semibold hover:bg-seda-off">
          <RefreshCw className="h-4 w-4" aria-hidden="true" /> Try again
        </button>
      </div>
    );
  if (loading && !hasData)
    return (
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-busy="true" aria-label="Loading">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className={`${card} h-28 animate-pulse bg-seda-off`} />
        ))}
      </div>
    );
  return null;
}

/** Subtle indicator while new figures load over the old ones. */
const Updating = ({ show }: { show: boolean }) =>
  show ? (
    <p className="mb-3 inline-flex items-center gap-2 text-xs text-stone-500" role="status">
      <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" /> Updating…
    </p>
  ) : null;

const prevText = (compare: boolean, v: number | null | undefined, f: (x: number) => string = fmtNum) =>
  !compare ? undefined : v === null || v === undefined ? null : f(v);
const ch = (compare: boolean, cur: number | null | undefined, prev: number | null | undefined) => (compare ? pctChange(cur, prev) : undefined);

const TRAFFIC_DEF = {
  views: "Every time a page on the public website was opened. Staff signed in to the CMS, search-engine crawlers and visitors with Do Not Track switched on aren't counted.",
  visitors: "Different people per day. Visitors can't be recognised from one day to the next (no cookies), so someone who visits on three days counts three times.",
  sessions: "Visits. Page views by the same visitor less than 30 minutes apart belong to one session.",
  duration: "Average time the website was visible on screen during a session. Measured when the visitor leaves a page; it can be lost if the browser closes abruptly, so this may be understated.",
  engagement: "Sessions that lasted at least 10 seconds of visible time or viewed two or more pages, as a share of all sessions.",
  bounce: "Sessions that weren't engaged (under 10 seconds and only one page), as a share of all sessions. Lower is better.",
  pps: "Average number of pages viewed in a session.",
};

function NoTrafficYet() {
  return (
    <EmptyState title="No website visits recorded in this period">
      Visits are counted by SEDA&rsquo;s own privacy-friendly tracker from the day it was installed on the website. Earlier periods have no data, and nothing is estimated.
    </EmptyState>
  );
}

function trafficChart(series: { bucket: string; views: number; visitors: number; sessions: number }[], previous: typeof series | null, unit: string, metric: "views" | "visitors" | "sessions", compare: boolean) {
  const names = { views: "Page views", visitors: "Visitors", sessions: "Sessions" };
  const lines = [{ name: names[metric], color: SERIES[0]!, values: series.map((s) => s[metric]), area: true }];
  if (compare && previous) lines.push({ name: "Previous period", color: PREVIOUS_COLOR, values: series.map((_, i) => previous[i]?.[metric] ?? 0), dashed: true, area: false } as never);
  return { lines, labels: series.map((s) => bucketLabel(s.bucket, unit)), longLabels: series.map((s) => bucketLabel(s.bucket, unit, true)) };
}

function MetricToggle({ value, onChange }: { value: "views" | "visitors" | "sessions"; onChange: (v: "views" | "visitors" | "sessions") => void }) {
  const opts = [
    { v: "views" as const, l: "Page views" },
    { v: "visitors" as const, l: "Visitors" },
    { v: "sessions" as const, l: "Sessions" },
  ];
  return (
    <div role="radiogroup" aria-label="Measure" className="inline-flex rounded-lg border border-seda-grey p-0.5">
      {opts.map((o) => (
        <button
          key={o.v}
          role="radio"
          aria-checked={value === o.v}
          onClick={() => onChange(o.v)}
          className={`rounded-md px-2.5 py-1 text-xs font-semibold ${value === o.v ? "bg-seda-forest text-white" : "text-seda-dark hover:bg-seda-off"}`}
        >
          {o.l}
        </button>
      ))}
    </div>
  );
}

// ─── Overview ─────────────────────────────────────────────────────────────

export function OverviewSection(p: SectionProps) {
  const { data: d, error, loading, retry } = useSection<Overview>(analyticsApi.overview, p);
  const [metric, setMetric] = useState<"views" | "visitors" | "sessions">("views");
  const st = <State loading={loading} error={error} retry={retry} hasData={!!d} />;
  if (!d) return st;
  const t = d.traffic;
  const pt = d.previousTraffic;
  const c = p.compare;
  const chart = trafficChart(d.series, null, d.range.unit, metric, false);
  return (
    <div className="space-y-6">
      {error ? st : <Updating show={loading} />}
      <Insights items={d.insights} />

      <h2 className="font-serif text-lg font-bold text-seda-forest">Website performance</h2>
      <KpiGrid>
        <KpiCard label="Page views" value={fmtNum(t.pageViews)} definition={TRAFFIC_DEF.views} change={ch(c, t.pageViews, pt.pageViews)} previous={prevText(c, pt.pageViews)} />
        <KpiCard label="Visitors" value={fmtNum(t.visitors)} definition={TRAFFIC_DEF.visitors} change={ch(c, t.visitors, pt.visitors)} previous={prevText(c, pt.visitors)} />
        <KpiCard label="Sessions" value={fmtNum(t.sessions)} definition={TRAFFIC_DEF.sessions} change={ch(c, t.sessions, pt.sessions)} previous={prevText(c, pt.sessions)} />
        <KpiCard label="Avg. session time" value={t.sessions ? fmtDuration(t.avgSessionMs) : "—"} definition={TRAFFIC_DEF.duration} change={ch(c, t.sessions ? t.avgSessionMs : null, pt.sessions ? pt.avgSessionMs : null)} previous={prevText(c, pt.sessions ? pt.avgSessionMs : null, fmtDuration)} />
        <KpiCard label="Engagement rate" value={t.engagementRate === null ? "—" : `${t.engagementRate}%`} definition={TRAFFIC_DEF.engagement} change={ch(c, t.engagementRate, pt.engagementRate)} previous={prevText(c, pt.engagementRate, (x) => `${x}%`)} />
        <KpiCard label="Bounce rate" value={t.bounceRate === null ? "—" : `${t.bounceRate}%`} definition={TRAFFIC_DEF.bounce} lowerIsBetter change={ch(c, t.bounceRate, pt.bounceRate)} previous={prevText(c, pt.bounceRate, (x) => `${x}%`)} />
      </KpiGrid>

      <ChartCard
        title="Website traffic"
        description={`${d.range.unit === "hour" ? "Hourly" : d.range.unit === "day" ? "Daily" : d.range.unit === "week" ? "Weekly" : "Monthly"} figures`}
        actions={<MetricToggle value={metric} onChange={setMetric} />}
        table={{ columns: ["Period", "Page views", "Visitors", "Sessions"], rows: d.series.map((s) => [bucketLabel(s.bucket, d.range.unit, true), s.views, s.visitors, s.sessions]) }}
      >
        {t.pageViews ? <TimeChart labels={chart.labels} longLabels={chart.longLabels} series={chart.lines} /> : <NoTrafficYet />}
      </ChartCard>

      <h2 className="font-serif text-lg font-bold text-seda-forest">Content</h2>
      <KpiGrid>
        <KpiCard label="Published news articles" value={fmtNum(d.content.newsPublished)} definition="News articles with the status Published at the end of the period." note={`${fmtNum(d.content.newsPublishedInPeriod)} published in this period`} href="/news" />
        <KpiCard label="Website pages viewed" value={fmtNum(d.content.pagesViewed)} definition="Different website pages (not articles or stories) that were opened at least once in the period. The site's fixed pages are part of the website code, so this counts the ones that received visits." />
        <KpiCard label="Most viewed article" value={d.content.mostViewedArticle?.title ?? "—"} definition="The news article with the most page views in the period." note={d.content.mostViewedArticle ? `${fmtNum(d.content.mostViewedArticle.views)} views` : "No article views yet"} />
        <KpiCard label="Most viewed page" value={d.content.mostViewedPage?.title ?? "—"} definition="The website page (not an article or story) with the most views in the period." note={d.content.mostViewedPage ? `${fmtNum(d.content.mostViewedPage.views)} views` : "No page views yet"} />
      </KpiGrid>

      {(d.enquiries || d.pledges || d.donationEnquiries) && (
        <>
          <h2 className="font-serif text-lg font-bold text-seda-forest">Engagement</h2>
          <KpiGrid>
            {d.enquiries && (
              <>
                <KpiCard label="Contact enquiries" value={fmtNum(d.enquiries.current.total)} definition="Messages sent through the website's contact form in the period." change={ch(c, d.enquiries.current.total, d.enquiries.previous.total)} previous={prevText(c, d.enquiries.previous.total)} href="/contact" />
                <KpiCard label="New enquiries" value={fmtNum(d.enquiries.current.new)} definition='Enquiries received in the period that still have the status "New" (not yet reviewed, replied to or closed).' href="/contact" />
              </>
            )}
            {d.donationEnquiries && (
              <KpiCard label="Donation enquiries" value={fmtNum(d.donationEnquiries.current)} definition='Contact-form messages with the subject "Donations and support". An enquiry is not a donation.' change={ch(c, d.donationEnquiries.current, d.donationEnquiries.previous)} previous={prevText(c, d.donationEnquiries.previous)} />
            )}
            {d.pledges && (
              <KpiCard label="Pledges recorded" value={fmtNum(d.pledges.current)} definition="Pledges (promises to give) made in the period. A pledge is not money received." change={ch(c, d.pledges.current, d.pledges.previous)} previous={prevText(c, d.pledges.previous)} href="/pledges" />
            )}
          </KpiGrid>
        </>
      )}
    </div>
  );
}

function Insights({ items }: { items: Overview["insights"] }) {
  return (
    <section className={`${card} p-4 sm:p-5`} aria-labelledby="insights-title">
      <h2 id="insights-title" className="flex items-center gap-2 font-serif text-lg font-bold text-seda-forest">
        <Lightbulb className="h-5 w-5 text-seda-green" aria-hidden="true" /> Insights
      </h2>
      {items.length === 0 ? (
        <p className="mt-2 text-sm text-stone-600">
          Nothing notable to report for this period. Observations appear only when the figures are large enough to support them; they describe what changed, not why.
        </p>
      ) : (
        <ul className="mt-3 grid gap-3 lg:grid-cols-2">
          {items.map((i) => (
            <li key={i.id} className="rounded-xl border border-seda-grey bg-seda-off/50 p-4">
              <p className="font-semibold text-seda-dark">{i.title}</p>
              <p className="mt-1 text-xs leading-relaxed text-stone-600">{i.explanation}</p>
              <dl className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs">
                {i.figures.map((f) => (
                  <div key={f.label} className="flex gap-1">
                    <dt className="text-stone-500">{f.label}:</dt>
                    <dd className="font-semibold text-seda-dark">{f.value}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500">
                <span>Period: {i.period}</span>
                <Link href={i.href} className="font-semibold text-seda-forest underline underline-offset-4 hover:text-seda-green">See details</Link>
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

// ─── Traffic ──────────────────────────────────────────────────────────────

export function TrafficSection(p: SectionProps) {
  const [source, setSource] = useState("");
  const [device, setDevice] = useState("");
  const [metric, setMetric] = useState<"views" | "visitors" | "sessions">("views");
  const { data: d, error, loading, retry } = useSection<Traffic>(analyticsApi.traffic, p, { source: source || undefined, device: device || undefined });
  const filters = (
    <div className="flex flex-col gap-2 sm:flex-row">
      <FilterSelect label="Traffic source" value={source} onChange={setSource} className="sm:w-48" options={[{ value: "", label: "All sources" }, ...Object.entries(SOURCE_LABELS).map(([value, label]) => ({ value, label }))]} />
      <FilterSelect label="Device" value={device} onChange={setDevice} className="sm:w-40" options={[{ value: "", label: "All devices" }, { value: "desktop", label: "Desktop" }, { value: "mobile", label: "Mobile" }, { value: "tablet", label: "Tablet" }]} />
    </div>
  );
  if (!d) return <div className="space-y-4">{filters}<State loading={loading} error={error} retry={retry} hasData={false} /></div>;
  const t = d.totals;
  const pt = d.previous;
  const c = p.compare;
  const chart = trafficChart(d.series, d.previousSeries, d.range.unit, metric, c);
  const keyed = (xs: { key: string; sessions: number }[], f: (k: string) => string = (k) => k) => xs.map((x) => ({ label: f(x.key), value: x.sessions }));
  return (
    <div className="space-y-6">
      {filters}
      {error ? <State loading={false} error={error} retry={retry} hasData /> : <Updating show={loading} />}
      <KpiGrid>
        <KpiCard label="Page views" value={fmtNum(t.pageViews)} definition={TRAFFIC_DEF.views} change={ch(c, t.pageViews, pt.pageViews)} previous={prevText(c, pt.pageViews)} />
        <KpiCard label="Visitors" value={fmtNum(t.visitors)} definition={TRAFFIC_DEF.visitors} change={ch(c, t.visitors, pt.visitors)} previous={prevText(c, pt.visitors)} />
        <KpiCard label="Sessions" value={fmtNum(t.sessions)} definition={TRAFFIC_DEF.sessions} change={ch(c, t.sessions, pt.sessions)} previous={prevText(c, pt.sessions)} />
        <KpiCard label="Pages per session" value={fmtNum(t.pagesPerSession)} definition={TRAFFIC_DEF.pps} change={ch(c, t.pagesPerSession, pt.pagesPerSession)} previous={prevText(c, pt.pagesPerSession)} />
        <KpiCard label="Avg. session time" value={t.sessions ? fmtDuration(t.avgSessionMs) : "—"} definition={TRAFFIC_DEF.duration} change={ch(c, t.sessions ? t.avgSessionMs : null, pt.sessions ? pt.avgSessionMs : null)} previous={prevText(c, pt.sessions ? pt.avgSessionMs : null, fmtDuration)} note={t.timeCoverage !== null ? `Time recorded for ${t.timeCoverage}% of page views` : undefined} />
        <KpiCard label="Engagement rate" value={t.engagementRate === null ? "—" : `${t.engagementRate}%`} definition={TRAFFIC_DEF.engagement} change={ch(c, t.engagementRate, pt.engagementRate)} previous={prevText(c, pt.engagementRate, (x) => `${x}%`)} />
        <KpiCard label="Bounce rate" value={t.bounceRate === null ? "—" : `${t.bounceRate}%`} definition={TRAFFIC_DEF.bounce} lowerIsBetter change={ch(c, t.bounceRate, pt.bounceRate)} previous={prevText(c, pt.bounceRate, (x) => `${x}%`)} />
        <KpiCard label="New vs returning" value="Not measured" definition="Telling new and returning visitors apart needs a cookie or stored ID on the visitor's device. SEDA's analytics deliberately stores neither, so this isn't measured." />
      </KpiGrid>

      <ChartCard
        title="Traffic over time"
        description={c ? "Dashed line: the equal-length period just before, aligned by position." : undefined}
        actions={<MetricToggle value={metric} onChange={setMetric} />}
        table={{
          columns: ["Period", "Page views", "Visitors", "Sessions", ...(c ? ["Previous: page views"] : [])],
          rows: d.series.map((s, i) => [bucketLabel(s.bucket, d.range.unit, true), s.views, s.visitors, s.sessions, ...(c ? [d.previousSeries[i]?.views ?? 0] : [])]),
        }}
      >
        {t.pageViews || (c && pt.pageViews) ? (
          <>
            {c && <Legend items={chart.lines.map((l) => ({ label: l.name, color: l.color, dashed: (l as { dashed?: boolean }).dashed }))} />}
            <TimeChart labels={chart.labels} longLabels={chart.longLabels} series={chart.lines} />
          </>
        ) : (
          <NoTrafficYet />
        )}
      </ChartCard>

      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard title="Traffic sources" description="How sessions started. Taken from the referring website and campaign tags (utm_source / utm_medium)." table={{ columns: ["Source", "Sessions"], rows: d.sources.map((s) => [SOURCE_LABELS[s.key] ?? s.key, s.sessions]) }}>
          <Distribution items={d.sources.map((s) => ({ label: SOURCE_LABELS[s.key] ?? s.key, value: s.sessions }))} />
        </ChartCard>
        <ChartCard title="Devices" description="Sessions by device type, from the browser's description of itself." table={{ columns: ["Device", "Sessions"], rows: d.devices.map((x) => [titleCase(x.key), x.sessions]) }}>
          <Distribution items={["desktop", "mobile", "tablet"].map((k) => ({ label: titleCase(k), value: d.devices.find((x) => x.key === k)?.sessions ?? 0 }))} />
        </ChartCard>
        <ChartCard title="Browsers" table={{ columns: ["Browser", "Sessions"], rows: d.browsers.map((x) => [x.key, x.sessions]) }}>
          <BarList items={keyed(d.browsers)} />
        </ChartCard>
        <ChartCard title="Operating systems" table={{ columns: ["Operating system", "Sessions"], rows: d.os.map((x) => [x.key, x.sessions]) }}>
          <BarList items={keyed(d.os)} />
        </ChartCard>
        <ChartCard title="Countries" description="Approximate location of the connection, from the hosting provider. Never an exact address." table={{ columns: ["Country", "Sessions"], rows: d.countries.map((x) => [x.key, x.sessions]) }}>
          <BarList items={keyed(d.countries, countryName)} empty="No location data for this period." />
        </ChartCard>
        <ChartCard title="Regions and cities" description="Approximate; shown only where the provider reports one." table={{ columns: ["Area", "Sessions"], rows: [...d.regions, ...d.cities].map((x) => [x.key, x.sessions]) }}>
          <BarList items={keyed(d.cities.filter((x) => x.key !== "Unknown")).slice(0, 10)} empty="No city-level data for this period." />
        </ChartCard>
        <ChartCard title="Landing pages" description="The first page of each session." table={{ columns: ["Page", "Sessions"], rows: d.landingPages.map((x) => [x.title, x.sessions]) }}>
          <BarList items={d.landingPages.map((x) => ({ label: x.title, value: x.sessions, sub: x.key, href: `${SITE_URL}${x.key}`, external: true }))} />
        </ChartCard>
        <ChartCard title="Referring websites" table={{ columns: ["Website", "Sessions"], rows: d.referrers.map((x) => [x.key, x.sessions]) }}>
          <BarList items={keyed(d.referrers)} empty="No visits from other websites in this period." />
        </ChartCard>
      </div>
    </div>
  );
}

const regionNames = typeof Intl !== "undefined" && "DisplayNames" in Intl ? new Intl.DisplayNames(["en"], { type: "region" }) : null;
function countryName(code: string) {
  if (code === "Unknown" || !/^[A-Z]{2}$/.test(code)) return code;
  try {
    return regionNames?.of(code) ?? code;
  } catch {
    return code;
  }
}

// ─── Content ──────────────────────────────────────────────────────────────

const TYPE_LABEL: Record<string, string> & { [k: string]: string } = { page: "Page", focus: "Focus area", news: "News", story: "Story" };
const editHref = (i: { type: string; recordId: string | null }) =>
  i.recordId ? (i.type === "news" ? `/news/${i.recordId}/edit` : i.type === "story" ? `/stories/${i.recordId}/edit` : null) : null;

export function ContentSection(p: SectionProps) {
  const [type, setType] = useState("");
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(1);
  const { data: d, error, loading, retry } = useSection<Content>(analyticsApi.content, p, { type: type || undefined, category: category || undefined, page, pageSize: 20 });
  useEffect(() => setPage(1), [type, category, p.from, p.to]);
  const filters = (
    <div className="flex flex-col gap-2 sm:flex-row">
      <FilterSelect label="Content type" value={type} onChange={setType} className="sm:w-44" options={[{ value: "", label: "All content" }, { value: "page", label: "Pages" }, { value: "focus", label: "Focus area pages" }, { value: "news", label: "News" }, { value: "story", label: "Stories" }]} />
      <FilterSelect label="Category" value={category} onChange={setCategory} className="sm:w-52" options={[{ value: "", label: "All categories" }, ...(d?.categories ?? []).map((c) => ({ value: c, label: c }))]} />
    </div>
  );
  if (!d) return <div className="space-y-4">{filters}<State loading={loading} error={error} retry={retry} hasData={false} /></div>;
  return (
    <div className="space-y-6">
      {filters}
      {error ? <State loading={false} error={error} retry={retry} hasData /> : <Updating show={loading} />}
      <ChartCard title="Views by content type" table={{ columns: ["Type", "Views"], rows: d.byType.map((b) => [TYPE_LABEL[b.key] ?? b.key, b.views]) }}>
        <Distribution items={d.byType.map((b) => ({ label: TYPE_LABEL[b.key] ?? b.key, value: b.views }))} />
      </ChartCard>
      <section className={`${card} overflow-hidden`}>
        <div className="flex flex-wrap items-baseline justify-between gap-2 px-4 pt-4 sm:px-5">
          <h3 className="font-serif text-base font-bold text-seda-forest">Content ranking</h3>
          <p className="text-xs text-stone-500">Trend compares views with the previous equal-length period.</p>
        </div>
        <div className="mt-3 overflow-x-auto">
          {d.items.length === 0 ? (
            <div className="p-4"><EmptyState title="No views recorded for this selection" /></div>
          ) : (
            <table className="w-full min-w-[760px] text-sm">
              <thead>
                <tr>
                  {["Title", "Type", "Views", "Visitors", "Avg. time on page", "Published", "Trend"].map((h, i) => (
                    <th key={h} className={`whitespace-nowrap bg-seda-off px-4 py-2.5 text-xs font-semibold uppercase tracking-wide text-stone-600 ${i > 1 ? "text-right" : "text-left"}`}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {d.items.map((i) => {
                  const edit = editHref(i);
                  return (
                    <tr key={i.path} className="border-t border-seda-grey">
                      <td className="max-w-[22rem] px-4 py-2.5">
                        <p className="truncate font-medium text-seda-dark" title={i.title}>
                          {edit ? <Link href={edit} className="hover:text-seda-green hover:underline">{i.title}</Link> : i.title}
                        </p>
                        <a href={`${SITE_URL}${i.path}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs text-stone-500 hover:text-seda-forest">
                          {i.path} <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      </td>
                      <td className="whitespace-nowrap px-4 py-2.5 text-stone-600">{TYPE_LABEL[i.type]}{i.category ? ` · ${i.category}` : ""}</td>
                      <td className="px-4 py-2.5 text-right font-semibold tabular-nums">{fmtNum(i.views)}</td>
                      <td className="px-4 py-2.5 text-right tabular-nums">{fmtNum(i.visitors)}</td>
                      <td className="px-4 py-2.5 text-right tabular-nums">{i.avgEngagedMs ? fmtDuration(i.avgEngagedMs) : "—"}</td>
                      <td className="whitespace-nowrap px-4 py-2.5 text-right text-stone-600">{i.publishedAt ? i.publishedAt.slice(0, 10) : "—"}</td>
                      <td className="whitespace-nowrap px-4 py-2.5 text-right">
                        <Trend change={i.change} previous={i.previousViews} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
        <Pagination page={d.page} totalPages={Math.max(1, Math.ceil(d.total / d.pageSize))} total={d.total} onPage={setPage} noun="pages and articles" />
      </section>
    </div>
  );
}

function Trend({ change, previous }: { change: number | null; previous: number }) {
  if (change === null) return <span className="text-xs text-stone-500">{previous === 0 ? "New this period" : "—"}</span>;
  return (
    <span className={`text-xs font-semibold ${change > 0 ? "text-[#0B4935]" : change < 0 ? "text-red-700" : "text-stone-600"}`}>
      {change > 0 ? "▲ +" : change < 0 ? "▼ " : ""}
      {change}%
    </span>
  );
}

// ─── News & Updates ───────────────────────────────────────────────────────

export function NewsSection(p: SectionProps) {
  const { data: d, error, loading, retry } = useSection<News>(analyticsApi.news, p);
  if (!d) return <State loading={loading} error={error} retry={retry} hasData={false} />;
  const labels = d.publications.map((x) => bucketLabel(x.bucket, d.unit));
  const longLabels = d.publications.map((x) => bucketLabel(x.bucket, d.unit, true));
  return (
    <div className="space-y-6">
      {error ? <State loading={false} error={error} retry={retry} hasData /> : <Updating show={loading} />}
      <KpiGrid>
        <KpiCard label="Article views" value={fmtNum(d.totalViews)} definition="Views of individual news article pages in the period." />
        <KpiCard label="Published articles" value={fmtNum(d.publishedTotal)} definition="News articles with the status Published at the end of the period." note={`${fmtNum(d.publishedInPeriod)} published in this period`} href="/news" />
        <KpiCard label="Avg. time on an article" value={fmtDuration(d.avgEngagedMs)} definition="Average visible time per article view, across articles where time was recorded." />
        <KpiCard label="Featured vs other" value={d.featured.avgViews === null ? "—" : `${fmtNum(d.featured.avgViews)} vs ${fmtNum(d.featured.otherAvgViews)}`} definition="Average views per featured article compared with other articles viewed in the period." note={`${d.featured.articles} featured, ${d.featured.otherArticles} other articles viewed`} />
      </KpiGrid>
      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard title="Most popular articles" table={{ columns: ["Article", "Views", "Visitors", "Avg. time"], rows: d.popular.map((i) => [i.title, i.views, i.visitors, fmtDuration(i.avgEngagedMs || null)]) }}>
          <BarList items={d.popular.map((i) => ({ label: i.title, value: i.views, sub: [i.category, i.publishedAt?.slice(0, 10)].filter(Boolean).join(" · "), href: editHref(i) ?? undefined }))} empty="No article views in this period." />
        </ChartCard>
        <ChartCard title="Least viewed published articles" description="Published articles with the fewest views in the period, including those with none." table={{ columns: ["Article", "Views", "Published"], rows: d.leastViewed.map((i) => [i.title, i.views, i.publishedAt?.slice(0, 10) ?? ""]) }}>
          <DataTable columns={["Article", "Views"]} rows={d.leastViewed.map((i) => [<Link key={i.recordId} href={`/news/${i.recordId}/edit`} className="hover:text-seda-green hover:underline">{i.title}</Link>, i.views])} empty="No published articles yet." />
        </ChartCard>
        <ChartCard title="Views by category" table={{ columns: ["Category", "Articles", "Views"], rows: d.byCategory.map((c) => [c.key, c.articles, c.views]) }}>
          <BarList items={d.byCategory.map((c) => ({ label: c.key, value: c.views, sub: `${c.articles} article${c.articles === 1 ? "" : "s"}` }))} empty="No article views in this period." />
        </ChartCard>
        <ChartCard title="How readers arrived" description="Source of the session in which each article was read." table={{ columns: ["Source", "Article views"], rows: d.sources.map((s) => [SOURCE_LABELS[s.key] ?? s.key, s.views]) }}>
          <BarList items={d.sources.map((s) => ({ label: SOURCE_LABELS[s.key] ?? s.key, value: s.views }))} empty="No article views in this period." />
        </ChartCard>
        <ChartCard title="Articles published" description="Two separate charts, since publishing and readership are different measures." table={{ columns: ["Period", "Published"], rows: d.publications.map((x, i) => [longLabels[i], x.published]) }}>
          <ColumnChart labels={labels} longLabels={longLabels} values={d.publications.map((x) => x.published)} name="Articles published" color={SERIES[1]} />
        </ChartCard>
        <ChartCard title="Article readership" table={{ columns: ["Period", "Article views"], rows: d.readership.map((x, i) => [longLabels[i], x.views]) }}>
          <ColumnChart labels={labels} longLabels={longLabels} values={d.readership.map((x) => x.views)} name="Article views" />
        </ChartCard>
      </div>
      <p className="text-xs text-stone-500">Article sharing isn&rsquo;t tracked, so it isn&rsquo;t reported.</p>
    </div>
  );
}

// ─── Focus areas ──────────────────────────────────────────────────────────

export function FocusSection(p: SectionProps) {
  const { data: d, error, loading, retry } = useSection<FocusAreas>(analyticsApi.focusAreas, p);
  const [area, setArea] = useState("");
  if (!d) return <State loading={loading} error={error} retry={retry} hasData={false} />;
  const shown = area ? d.areas.filter((a) => a.slug === area) : d.areas;
  const labels = d.areas[0]?.trend.map((t) => bucketLabel(t.bucket, d.unit)) ?? [];
  const longLabels = d.areas[0]?.trend.map((t) => bucketLabel(t.bucket, d.unit, true)) ?? [];
  const lines = shown.map((a) => ({ name: a.name, color: SERIES[d.areas.indexOf(a)] ?? "#19A65A", values: a.trend.map((t) => t.views) }));
  return (
    <div className="space-y-6">
      <FilterSelect label="Focus area" value={area} onChange={setArea} className="sm:w-56" options={[{ value: "", label: "All four focus areas" }, ...d.areas.map((a) => ({ value: a.slug, label: a.name }))]} />
      {error ? <State loading={false} error={error} retry={retry} hasData /> : <Updating show={loading} />}
      <p className="rounded-xl border border-[#DDF3D0] bg-[#DDF3D0]/40 px-4 py-3 text-sm text-seda-dark">
        These figures show interest on the website. They are not beneficiaries reached, communities served or projects completed.
      </p>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {shown.map((a) => (
          <div key={a.slug} className={`${card} p-4 sm:p-5`}>
            <p className="font-serif text-base font-bold text-seda-forest">{a.name}</p>
            <dl className="mt-3 space-y-1.5 text-sm">
              <Row label="Page views" value={fmtNum(a.pageViews)} extra={p.compare ? <Trend change={a.change} previous={a.previousPageViews} /> : null} />
              <Row label="Visitors" value={fmtNum(a.visitors)} />
              <Row label="Published articles" value={fmtNum(a.articles)} />
              <Row label="Article views" value={fmtNum(a.articleViews)} />
              <Row label="Active programmes" value={fmtNum(a.activeProgrammes)} />
              {a.pledges !== null && <Row label="Pledges" value={`${fmtNum(a.pledges)}${a.inKindPledges ? ` (${a.inKindPledges} in-kind)` : ""}`} />}
            </dl>
            <a href={`${SITE_URL}/our-work/${a.slug}`} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-seda-forest hover:text-seda-green">
              View page <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          </div>
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard title="Focus area comparison" description="Page views of each focus area page in the period." table={{ columns: ["Focus area", "Page views", "Article views"], rows: d.areas.map((a) => [a.name, a.pageViews, a.articleViews]) }}>
          <BarList items={d.areas.map((a) => ({ label: a.name, value: a.pageViews, sub: `${fmtNum(a.articleViews)} views of related articles` }))} empty="No focus area page views in this period." />
        </ChartCard>
        <ChartCard title="Engagement trend" table={{ columns: ["Period", ...shown.map((a) => a.name)], rows: labels.map((_, i) => [longLabels[i], ...shown.map((a) => a.trend[i]?.views ?? 0)]) }}>
          {shown.some((a) => a.pageViews) ? (
            <>
              <Legend items={lines.map((l) => ({ label: l.name, color: l.color }))} />
              <TimeChart labels={labels} longLabels={longLabels} series={lines} height={220} />
            </>
          ) : (
            <NoTrafficYet />
          )}
        </ChartCard>
      </div>
      {d.pledgeValues && d.pledgeValues.length > 0 && (
        <ChartCard title="Financial pledges by focus area" description="Promised amounts (not money received), excluding cancelled and expired pledges.">
          <DataTable columns={["Focus area", "Currency", "Pledged"]} rows={d.pledgeValues.map((v) => [FOCUS_NAMES[v.area] ?? v.area, v.currency, fmtNum(v.pledged)])} />
        </ChartCard>
      )}
      <p className="text-xs leading-relaxed text-stone-500">
        Articles count towards a focus area when their news category has the focus area&rsquo;s name; programmes when their category does. Enquiries and donation enquiries aren&rsquo;t linked to a focus area, so they aren&rsquo;t shown here.
      </p>
    </div>
  );
}

function Row({ label, value, extra }: { label: string; value: string; extra?: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-2">
      <dt className="text-stone-500">{label}</dt>
      <dd className="flex items-baseline gap-2 font-semibold tabular-nums text-seda-dark">{value}{extra}</dd>
    </div>
  );
}

// ─── Enquiries ────────────────────────────────────────────────────────────

const ENQUIRY_STATUSES = ["NEW", "IN_REVIEW", "REPLIED", "CLOSED"];

export function EnquiriesSection(p: SectionProps) {
  const { data: d, error, loading, retry } = useSection<Enquiries>(analyticsApi.enquiries, p);
  const [status, setStatus] = useState("");
  if (!d) return <State loading={loading} error={error} retry={retry} hasData={false} />;
  const t = d.totals;
  const c = p.compare;
  const labels = d.series.map((x) => bucketLabel(x.bucket, d.unit));
  const longLabels = d.series.map((x) => bucketLabel(x.bucket, d.unit, true));
  const recent = status ? d.recent.filter((m) => m.status === status) : d.recent;
  return (
    <div className="space-y-6">
      {error ? <State loading={false} error={error} retry={retry} hasData /> : <Updating show={loading} />}
      <KpiGrid>
        <KpiCard label="Enquiries received" value={fmtNum(t.total)} definition="Messages sent through the website's contact form in the period." change={ch(c, t.total, d.previous?.total)} previous={prevText(c, d.previous?.total)} href="/contact" />
        <KpiCard label="Status New" value={fmtNum(t.new)} definition='Received in the period and still marked "New".' />
        <KpiCard label="Unread" value={fmtNum(t.unread)} definition="Received in the period and not yet opened in the CMS." />
        <KpiCard label="Replied" value={fmtNum(t.replied)} definition="Received in the period and answered with a reply sent from the CMS (or marked Replied)." />
        <KpiCard label="Archived" value={fmtNum(t.archived)} definition="Received in the period and since archived." />
        <KpiCard label="Read" value={fmtNum(t.read)} definition="Received in the period and opened in the CMS." />
        <KpiCard
          label="Median reply time"
          value={d.response.medianSeconds === null ? "—" : fmtDuration(d.response.medianSeconds * 1000)}
          definition="Time from an enquiry arriving to the first reply sent from the CMS. Replies sent from a personal mailbox aren't recorded, so they aren't included."
          note={d.response.replied ? `Based on ${d.response.replied} replied enquir${d.response.replied === 1 ? "y" : "ies"}; average ${fmtDuration((d.response.avgSeconds ?? 0) * 1000)}` : "No replies sent from the CMS for this period"}
        />
        <KpiCard label="Donation enquiries" value={fmtNum(t.donationEnquiries)} definition='Enquiries with the subject "Donations and support".' />
      </KpiGrid>
      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard title="By category" description="The subject chosen on the contact form." table={{ columns: ["Category", "Enquiries"], rows: d.byCategory.map((x) => [x.key, x.count]) }}>
          <BarList items={d.byCategory.map((x) => ({ label: x.key, value: x.count }))} empty="No enquiries in this period." />
        </ChartCard>
        <ChartCard title="By status" table={{ columns: ["Status", "Enquiries"], rows: d.byStatus.map((x) => [titleCase(x.key), x.count]) }}>
          <Distribution items={ENQUIRY_STATUSES.map((s) => ({ label: titleCase(s), value: d.byStatus.find((x) => x.key === s)?.count ?? 0 }))} empty="No enquiries in this period." />
        </ChartCard>
        <ChartCard title="Enquiries over time" table={{ columns: ["Period", "Enquiries"], rows: d.series.map((x, i) => [longLabels[i], x.count]) }}>
          <ColumnChart labels={labels} longLabels={longLabels} values={d.series.map((x) => x.count)} name="Enquiries" />
        </ChartCard>
        <ChartCard title="Monthly trend" description="The 12 months up to the end of the period." table={{ columns: ["Month", "Enquiries"], rows: d.monthly.map((x) => [bucketLabel(x.bucket, "month", true), x.count]) }}>
          <ColumnChart labels={d.monthly.map((x) => bucketLabel(x.bucket, "month"))} longLabels={d.monthly.map((x) => bucketLabel(x.bucket, "month", true))} values={d.monthly.map((x) => x.count)} name="Enquiries" color={SERIES[1]} />
        </ChartCard>
      </div>
      <section className={`${card} p-4 sm:p-5`}>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-serif text-base font-bold text-seda-forest">Enquiries in this period</h3>
          <FilterSelect label="Status" value={status} onChange={setStatus} className="w-44" options={[{ value: "", label: "All statuses" }, ...ENQUIRY_STATUSES.map((s) => ({ value: s, label: titleCase(s) }))]} />
        </div>
        <p className="mb-3 text-xs text-stone-500">Message text and sender details stay in Enquiries; open one to read it. Showing up to the 50 most recent.</p>
        <DataTable
          columns={["Received", "Category", "Status", "Read", "Replied"]}
          rows={recent.map((m) => [
            <Link key={m.id} href={`/contact?message=${m.id}`} className="font-medium hover:text-seda-green hover:underline">{m.createdAt ? new Date(m.createdAt).toLocaleString("en-GB", { timeZone: "Africa/Freetown", dateStyle: "medium", timeStyle: "short" }) : "—"}</Link>,
            m.category,
            titleCase(m.status),
            m.isRead ? "Yes" : "No",
            m.replied ? "Yes" : "No",
          ])}
          empty="No enquiries match."
        />
      </section>
    </div>
  );
}

// ─── Donations & pledges ──────────────────────────────────────────────────

const PLEDGE_STATUSES = ["NEW", "CONTACTED", "CONFIRMED", "PARTIALLY_FULFILLED", "FULFILLED", "CANCELLED", "EXPIRED"];

export function FundraisingSection(p: SectionProps) {
  const { data: d, error, loading, retry } = useSection<Fundraising>(analyticsApi.fundraising, p);
  if (!d) return <State loading={loading} error={error} retry={retry} hasData={false} />;
  const c = p.compare;
  const labels = d.series.map((x) => bucketLabel(x.bucket, d.unit));
  const longLabels = d.series.map((x) => bucketLabel(x.bucket, d.unit, true));
  return (
    <div className="space-y-6">
      {error ? <State loading={false} error={error} retry={retry} hasData /> : <Updating show={loading} />}
      <h2 className="font-serif text-lg font-bold text-seda-forest">Donations</h2>
      <div className="grid gap-3 md:grid-cols-3">
        <KpiCard label="A. Donation enquiries" value={fmtNum(d.donationEnquiries)} definition='Contact-form messages with the subject "Donations and support". An enquiry is not a donation.' change={ch(c, d.donationEnquiries, d.previousDonationEnquiries)} previous={prevText(c, d.previousDonationEnquiries)} />
        <KpiCard label="B. Confirmed donations" value={d.onlineDonations.recorded ? fmtNum(d.onlineDonations.successful) : "Not available"} definition="Donations confirmed by a payment provider. The website has no payment integration, so none are recorded." />
        <KpiCard label="C. Funds received" value="Not available" definition="Money actually received. Without a payment integration the CMS has no record of funds received, so no figure is shown rather than an estimate." />
      </div>

      <h2 className="font-serif text-lg font-bold text-seda-forest">Pledges</h2>
      <p className="text-sm text-stone-600">A pledge is a promise to give. Pledged and outstanding values are not money received.</p>
      <KpiGrid>
        <KpiCard label="Pledges recorded" value={fmtNum(d.pledges.total)} definition="Pledges made in the period." change={ch(c, d.pledges.total, d.previousPledges?.total)} previous={prevText(c, d.previousPledges?.total)} href="/pledges" />
        <KpiCard label="Fulfilment rate" value={d.pledges.fulfilmentRate === null ? "—" : `${d.pledges.fulfilmentRate}%`} definition="Pledges made in the period that are now marked Fulfilled, as a share of all pledges made in the period." change={ch(c, d.pledges.fulfilmentRate, d.previousPledges?.fulfilmentRate)} previous={prevText(c, d.previousPledges?.fulfilmentRate, (x) => `${x}%`)} />
        {PLEDGE_STATUSES.filter((s) => ["NEW", "CONFIRMED", "PARTIALLY_FULFILLED", "FULFILLED"].includes(s)).map((s) => (
          <KpiCard key={s} label={s === "NEW" ? "Pending (new)" : titleCase(s)} value={fmtNum(d.byStatus.find((x) => x.key === s)?.count ?? 0)} definition={`Pledges made in the period with the status ${titleCase(s)}.`} />
        ))}
        <KpiCard label="Cancelled or expired" value={fmtNum(d.byStatus.filter((x) => x.key === "CANCELLED" || x.key === "EXPIRED").reduce((s, x) => s + x.count, 0))} definition="Pledges made in the period that were cancelled or have expired." />
      </KpiGrid>
      {d.values.length > 0 && (
        <ChartCard title="Pledge values" description="Financial pledges only, per currency. Outstanding covers New, Contacted, Confirmed and Partially fulfilled pledges; pledged value excludes cancelled and expired ones.">
          <DataTable columns={["Currency", "Pledged", "Fulfilled (recorded by staff)", "Outstanding"]} rows={d.values.map((v) => [v.currency, fmtNum(v.pledged), fmtNum(v.fulfilled), fmtNum(v.outstanding)])} />
        </ChartCard>
      )}
      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard title="By status" table={{ columns: ["Status", "Pledges"], rows: d.byStatus.map((x) => [titleCase(x.key), x.count]) }}>
          <BarList items={PLEDGE_STATUSES.map((s) => ({ label: titleCase(s), value: d.byStatus.find((x) => x.key === s)?.count ?? 0 }))} empty="No pledges in this period." />
        </ChartCard>
        <ChartCard title="By focus area" table={{ columns: ["Focus area", "Pledges"], rows: d.byFocusArea.map((x) => [FOCUS_NAMES[x.key] ?? x.key, x.count]) }}>
          <BarList items={d.byFocusArea.map((x) => ({ label: FOCUS_NAMES[x.key] ?? x.key, value: x.count }))} empty="No pledges in this period." />
        </ChartCard>
        <ChartCard title="Financial and in-kind" table={{ columns: ["Type", "Pledges"], rows: d.byType.map((x) => [titleCase(x.key), x.count]) }}>
          <Distribution items={["FINANCIAL", "IN_KIND"].map((k) => ({ label: k === "IN_KIND" ? "In-kind" : "Financial", value: d.byType.find((x) => x.key === k)?.count ?? 0 }))} empty="No pledges in this period." />
        </ChartCard>
        <ChartCard title="By supporter type" description="Organisation: an organisation name was given on the pledge." table={{ columns: ["Supporter", "Pledges"], rows: d.bySupporter.map((x) => [x.key, x.count]) }}>
          <Distribution items={["Individual", "Organisation"].map((k) => ({ label: k, value: d.bySupporter.find((x) => x.key === k)?.count ?? 0 }))} empty="No pledges in this period." />
        </ChartCard>
      </div>
      <ChartCard title="Pledges over time" table={{ columns: ["Period", "Pledges"], rows: d.series.map((x, i) => [longLabels[i], x.count]) }}>
        <ColumnChart labels={labels} longLabels={longLabels} values={d.series.map((x) => x.count)} name="Pledges" color={SERIES[3]} />
      </ChartCard>
    </div>
  );
}

// ─── Administrator activity ───────────────────────────────────────────────

export function AdminSection(p: SectionProps) {
  const { data: d, error, loading, retry } = useSection<AdminActivity>(analyticsApi.adminActivity, p);
  if (!d) return <State loading={loading} error={error} retry={retry} hasData={false} />;
  const t = d.totals;
  const labels = d.series.map((x) => bucketLabel(x.bucket, d.unit));
  const longLabels = d.series.map((x) => bucketLabel(x.bucket, d.unit, true));
  return (
    <div className="space-y-6">
      {error ? <State loading={false} error={error} retry={retry} hasData /> : <Updating show={loading} />}
      <KpiGrid>
        <KpiCard label="Actions" value={fmtNum(t.actions)} definition="All changes recorded in the CMS audit log in the period." href="/audit-logs" />
        <KpiCard label="Content created" value={fmtNum(t.contentCreated)} definition="New records of any kind (articles, slides, programmes, board members…)." />
        <KpiCard label="Articles published" value={fmtNum(t.articlesPublished)} definition="News articles whose publication date falls in the period." />
        <KpiCard label="Page content updated" value={fmtNum(t.pagesUpdated)} definition="Edits to hero slides, gallery, impact figures, programmes, partners, communities and stories." />
        <KpiCard label="Board profile changes" value={fmtNum(t.boardChanges)} definition="Board members added, edited or removed." />
        <KpiCard label="Media uploaded" value={fmtNum(t.mediaUploaded)} definition="Files uploaded to the media library." />
        <KpiCard label="Settings changes" value={fmtNum(t.settingsChanges)} definition="Saves of the website settings." />
        <KpiCard label="New CMS accounts" value={fmtNum(t.newAccounts)} definition="User accounts created in the CMS." />
      </KpiGrid>
      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard title="Activity by administrator" table={{ columns: ["Administrator", "Actions"], rows: d.byActor.map((x) => [x.key, x.count]) }}>
          <BarList items={d.byActor.map((x) => ({ label: x.key, value: x.count }))} empty="No activity in this period." />
        </ChartCard>
        <ChartCard title="Types of action" table={{ columns: ["Action", "Count"], rows: d.byAction.map((x) => [x.key, x.count]) }}>
          <BarList items={d.byAction.slice(0, 10).map((x) => ({ label: x.key.replace(/_/g, " ").replace(".", ": "), value: x.count }))} color={SERIES[1]} empty="No activity in this period." />
        </ChartCard>
      </div>
      <ChartCard title="Activity over time" table={{ columns: ["Period", "Actions"], rows: d.series.map((x, i) => [longLabels[i], x.count]) }}>
        <ColumnChart labels={labels} longLabels={longLabels} values={d.series.map((x) => x.count)} name="Actions" />
      </ChartCard>
      <ChartCard title="Recent activity">
        <DataTable
          columns={["Time", "Administrator", "Action", "Item"]}
          rows={d.recent.map((x) => [
            x.at ? new Date(x.at).toLocaleString("en-GB", { timeZone: "Africa/Freetown", dateStyle: "medium", timeStyle: "short" }) : "—",
            x.actor,
            x.action.replace(/_/g, " ").replace(".", ": "),
            x.label ?? "—",
          ])}
          empty="No activity in this period."
        />
      </ChartCard>
    </div>
  );
}
