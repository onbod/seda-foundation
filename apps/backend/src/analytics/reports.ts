import type { UserRole } from "@dbc/types";
import { AnalyticsService, FOCUS_AREAS } from "./analytics.service";
import type { Report, ReportTable } from "./export";
import { REPORT_TZ, change, type Range } from "./range";

export const VIEW_ROLES: UserRole[] = ["SUPER_ADMIN", "ADMIN", "STAFF"];
// Matches who may read enquiries in the contact module.
export const ENQUIRY_ROLES: UserRole[] = ["SUPER_ADMIN", "ADMIN", "STAFF"];
export const FINANCE_ROLES: UserRole[] = ["SUPER_ADMIN", "ADMIN", "STAFF"];
export const ADMIN_ROLES: UserRole[] = ["SUPER_ADMIN", "ADMIN"];

export const REPORT_TYPES = {
  website: { title: "Website Performance Report", roles: VIEW_ROLES },
  audience: { title: "Audience and Traffic Report", roles: VIEW_ROLES },
  content: { title: "Content Performance Report", roles: VIEW_ROLES },
  news: { title: "News & Updates Report", roles: VIEW_ROLES },
  focus: { title: "Focus Areas Report", roles: VIEW_ROLES },
  enquiries: { title: "Enquiries Report", roles: ENQUIRY_ROLES },
  donations: { title: "Donations Report", roles: FINANCE_ROLES },
  pledges: { title: "Pledges Report", roles: FINANCE_ROLES },
  admin: { title: "Administrator Activity Report", roles: ADMIN_ROLES },
} as const;
export type ReportType = keyof typeof REPORT_TYPES;

export const can = (roles: readonly string[], allowed: readonly string[]) => roles.some((r) => allowed.includes(r));

const num = (x: number | null | undefined) => (x === null || x === undefined ? "—" : x.toLocaleString("en-GB"));
const pctOf = (x: number | null) => (x === null ? "—" : `${x}%`);
const changeText = (c: number | null) => (c === null ? "n/a (no earlier data)" : `${c > 0 ? "+" : ""}${c}%`);
export function duration(ms: number | null): string {
  if (ms === null) return "—";
  const s = Math.round(ms / 1000);
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ${String(s % 60).padStart(2, "0")}s`;
  return `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, "0")}m`;
}
const money = (currency: string, x: number) => `${currency} ${x.toLocaleString("en-GB", { maximumFractionDigits: 2 })}`;
const area = (slug: string) => FOCUS_AREAS.find((a) => a.slug === slug)?.name ?? (slug === "unspecified" ? "Not specified" : slug);
const label = (s: string) => s.replace(/_/g, " ").toLowerCase().replace(/^\w/, (c) => c.toUpperCase());

const TRAFFIC_NOTES = [
  "Page views and visits are recorded by SEDA's own privacy-friendly website analytics, which started when the tracker was installed. No cookies are used and no IP addresses are stored.",
  "Visitors: unique visitors per day. Someone who visits on three different days counts three times, because visitors can't be recognised from one day to the next.",
  "Session: a visit; page views by the same visitor less than 30 minutes apart.",
  "Engaged session: lasted at least 10 seconds of visible time or viewed two or more pages. Engagement rate = engaged sessions ÷ sessions; bounce rate is the remainder.",
  "Time on page is reported when the visitor leaves the page and can be lost if the browser closes abruptly, so durations may be understated.",
  "Every page load counts, including refreshes and visits by CMS staff. Search-engine crawlers and other automated tools aren't counted. Visitors with Do Not Track or Global Privacy Control switched on aren't recorded.",
  "Location is the approximate country, region and city reported by the hosting provider for the connection; it can be wrong, and it is never an exact address.",
];

export interface ReportFilters {
  /** Content report: page | focus | news | story. */
  contentType?: string;
  /** Focus areas report: one focus area slug. */
  focusArea?: string;
  /** Enquiries report: enquiry status for the enquiry list. */
  status?: string;
}

export async function buildReport(type: ReportType, r: Range, svc: AnalyticsService, filters: ReportFilters = {}): Promise<Report> {
  const base = {
    type,
    title: REPORT_TYPES[type].title,
    organisation: "SEDA Foundation (Social and Economic Development for Africa)",
    period: { from: r.from, to: r.to, timezone: `${REPORT_TZ} (GMT)` },
    generatedAt: new Date().toISOString(),
  };
  const tables: ReportTable[] = [];
  let summary: Report["summary"] = [];
  let notes: string[] = [];

  switch (type) {
    case "website":
    case "audience": {
      const t = await svc.traffic(r, {}, true);
      const p = t.previous!;
      summary = [
        { label: "Page views", value: `${num(t.totals.pageViews)} (${changeText(change(t.totals.pageViews, p.pageViews))} vs previous period)` },
        { label: "Visitors (daily unique)", value: `${num(t.totals.visitors)} (${changeText(change(t.totals.visitors, p.visitors))})` },
        { label: "Sessions", value: `${num(t.totals.sessions)} (${changeText(change(t.totals.sessions, p.sessions))})` },
        { label: "Average engaged time per session", value: duration(t.totals.avgSessionMs) },
        { label: "Pages per session", value: num(t.totals.pagesPerSession) },
        { label: "Engagement rate", value: pctOf(t.totals.engagementRate) },
        { label: "Bounce rate", value: pctOf(t.totals.bounceRate) },
      ];
      tables.push({
        title: "Traffic over time",
        columns: [`Period start (${r.unit})`, "Page views", "Visitors", "Sessions"],
        rows: t.series.map((s) => [s.bucket.replace("T", " "), s.views, s.visitors, s.sessions]),
      });
      tables.push({ title: "Traffic sources", columns: ["Source", "Sessions"], rows: t.sources.map((s) => [label(s.key), s.sessions]) });
      if (type === "audience") {
        tables.push({ title: "Devices", columns: ["Device", "Sessions", "Page views"], rows: t.devices.map((d) => [label(d.key), d.sessions, d.views]) });
        tables.push({ title: "Browsers", columns: ["Browser", "Sessions"], rows: t.browsers.map((d) => [d.key, d.sessions]) });
        tables.push({ title: "Operating systems", columns: ["Operating system", "Sessions"], rows: t.os.map((d) => [d.key, d.sessions]) });
        tables.push({ title: "Countries", columns: ["Country", "Sessions"], rows: t.countries.map((d) => [d.key, d.sessions]) });
        tables.push({ title: "Regions", columns: ["Region (approximate)", "Sessions"], rows: t.regions.map((d) => [d.key, d.sessions]) });
        tables.push({ title: "Cities", columns: ["City (approximate)", "Sessions"], rows: t.cities.map((d) => [d.key, d.sessions]) });
        tables.push({ title: "Referring websites", columns: ["Website", "Sessions"], rows: t.referrers.map((d) => [d.key, d.sessions]) });
      }
      tables.push({ title: "Landing pages", columns: ["Page", "Path", "Sessions started"], rows: t.landingPages.map((d) => [d.title, d.key, d.sessions]) });
      notes = TRAFFIC_NOTES;
      break;
    }
    case "content": {
      const c = await svc.content(r, { page: 1, pageSize: 500, type: filters.contentType });
      summary = [
        { label: "Pages and articles viewed", value: num(c.total) },
        { label: "Most viewed article", value: c.mostViewedArticle ? `${c.mostViewedArticle.title} (${num(c.mostViewedArticle.views)} views)` : "—" },
        { label: "Most viewed page", value: c.mostViewedPage ? `${c.mostViewedPage.title} (${num(c.mostViewedPage.views)} views)` : "—" },
        ...c.byType.map((b) => ({ label: `Views of ${b.key === "focus" ? "focus area pages" : b.key === "page" ? "other pages" : b.key === "news" ? "news articles" : "stories"}`, value: num(b.views) })),
      ];
      tables.push({
        title: "Content ranking",
        columns: ["Title", "Type", "Path", "Views", "Visitors", "Avg. time on page", "Published", "Previous period views", "Change"],
        rows: c.items.map((i) => [i.title, label(i.type), i.path, i.views, i.visitors, duration(i.avgEngagedMs || null), i.publishedAt?.slice(0, 10) ?? "", i.previousViews, i.change === null ? "" : `${i.change}%`]),
      });
      notes = TRAFFIC_NOTES.slice(0, 2).concat(TRAFFIC_NOTES[4]);
      break;
    }
    case "news": {
      const n = await svc.news(r);
      summary = [
        { label: "Article views", value: num(n.totalViews) },
        { label: "Published articles (total at period end)", value: num(n.publishedTotal) },
        { label: "Articles published in period", value: num(n.publishedInPeriod) },
        { label: "Average time on an article", value: duration(n.avgEngagedMs) },
        { label: "Featured articles: average views", value: num(n.featured.avgViews) },
        { label: "Other articles: average views", value: num(n.featured.otherAvgViews) },
      ];
      tables.push({ title: "Most viewed articles", columns: ["Article", "Category", "Views", "Visitors", "Avg. time", "Published"], rows: n.popular.map((i) => [i.title, i.category ?? "", i.views, i.visitors, duration(i.avgEngagedMs || null), i.publishedAt?.slice(0, 10) ?? ""]) });
      tables.push({ title: "Least viewed published articles", columns: ["Article", "Views", "Published"], rows: n.leastViewed.map((i) => [i.title, i.views, i.publishedAt?.slice(0, 10) ?? ""]) });
      tables.push({ title: "Views by category", columns: ["Category", "Articles viewed", "Views"], rows: n.byCategory.map((c) => [c.key, c.articles, c.views]) });
      tables.push({ title: "How readers arrived", columns: ["Source of the visit", "Article views"], rows: n.sources.map((s) => [label(s.key), s.views]) });
      tables.push({
        title: "Publishing and readership",
        columns: [`Period start (${n.unit})`, "Articles published", "Article views"],
        rows: n.publications.map((p, i) => [p.bucket.slice(0, 10), p.published, n.readership[i]?.views ?? 0]),
      });
      notes = ["Sharing of articles isn't tracked, so it isn't reported.", ...TRAFFIC_NOTES.slice(0, 2)];
      break;
    }
    case "focus": {
      const f = await svc.focusAreas(r, false);
      if (filters.focusArea) f.areas = f.areas.filter((a) => a.slug === filters.focusArea);
      summary = f.areas.map((a) => ({ label: `${a.name}: page views`, value: `${num(a.pageViews)} (${changeText(a.change)})` }));
      tables.push({
        title: "Focus areas",
        columns: ["Focus area", "Page views", "Visitors", "Previous period views", "Published articles", "Article views", "Active programmes"],
        rows: f.areas.map((a) => [a.name, a.pageViews, a.visitors, a.previousPageViews, a.articles, a.articleViews, a.activeProgrammes]),
      });
      notes = [
        "These figures measure interest on the website only. They are not beneficiaries reached, communities served or projects completed.",
        "Articles count towards a focus area when their news category has the focus area's name. Programmes count when their category has the focus area's name.",
        ...TRAFFIC_NOTES.slice(0, 1),
      ];
      break;
    }
    case "enquiries": {
      const e = await svc.enquiries(r, true);
      summary = [
        { label: "Enquiries received", value: `${num(e.totals.total)} (${changeText(change(e.totals.total, e.previous?.total))})` },
        { label: "Status New", value: num(e.totals.new) },
        { label: "Unread", value: num(e.totals.unread) },
        { label: "Replied", value: num(e.totals.replied) },
        { label: "Archived", value: num(e.totals.archived) },
        { label: "Donation enquiries", value: num(e.totals.donationEnquiries) },
        { label: "Median time to first reply", value: e.response.medianSeconds === null ? "—" : duration(e.response.medianSeconds * 1000) },
      ];
      tables.push({ title: "By category", columns: ["Category (contact form subject)", "Enquiries"], rows: e.byCategory.map((c) => [c.key, c.count]) });
      tables.push({ title: "By status", columns: ["Status", "Enquiries"], rows: e.byStatus.map((c) => [label(c.key), c.count]) });
      tables.push({ title: "Enquiries over time", columns: [`Period start (${e.unit})`, "Enquiries"], rows: e.series.map((s) => [s.bucket.slice(0, 10), s.count]) });
      tables.push({
        title: "Enquiry list",
        columns: ["Received", "Category", "Status", "Read", "Replied", "Archived"],
        rows: e.recent.filter((m) => !filters.status || m.status === filters.status).map((m) => [m.createdAt?.slice(0, 16).replace("T", " ") ?? "", m.category, label(m.status), m.isRead ? "Yes" : "No", m.replied ? "Yes" : "No", m.archived ? "Yes" : "No"]),
      });
      notes = [
        "Names, email addresses and message text are deliberately left out of this report.",
        "Reply time is measured from when the enquiry arrived to when the first reply was sent from the CMS; replies sent from a personal mailbox aren't recorded.",
        "The enquiry list shows the 50 most recent enquiries in the period.",
      ];
      break;
    }
    case "donations":
    case "pledges": {
      const d = await svc.fundraising(r, true);
      if (type === "donations") {
        summary = [
          { label: "A. Donation enquiries received", value: num(d.donationEnquiries) },
          { label: "B. Confirmed donations", value: d.onlineDonations.recorded ? num(d.onlineDonations.successful) : "Not available: no payment integration records donations" },
          { label: "C. Funds received", value: "Not available: no payment integration records donations" },
          { label: "Pledges recorded (promises, not money received)", value: num(d.pledges.total) },
        ];
        notes = [
          "Donation enquiries are contact-form messages with the subject \"Donations and support\".",
          "The website doesn't take payments, so no donation amount is reported as money received. Pledges are promises to give and are reported separately.",
        ];
      } else {
        summary = [
          { label: "Pledges recorded", value: `${num(d.pledges.total)} (${changeText(change(d.pledges.total, d.previousPledges?.total))})` },
          { label: "Fulfilment rate", value: pctOf(d.pledges.fulfilmentRate) },
          ...d.values.flatMap((v) => [
            { label: `Pledged value (${v.currency})`, value: money(v.currency, v.pledged) },
            { label: `Fulfilled value (${v.currency})`, value: money(v.currency, v.fulfilled) },
            { label: `Outstanding value (${v.currency})`, value: money(v.currency, v.outstanding) },
          ]),
        ];
        tables.push({ title: "By status", columns: ["Status", "Pledges"], rows: d.byStatus.map((s) => [label(s.key), s.count]) });
        tables.push({ title: "By focus area", columns: ["Focus area", "Pledges"], rows: d.byFocusArea.map((s) => [area(s.key), s.count]) });
        tables.push({ title: "Financial and in-kind", columns: ["Type", "Pledges"], rows: d.byType.map((s) => [label(s.key), s.count]) });
        tables.push({ title: "By supporter type", columns: ["Supporter", "Pledges"], rows: d.bySupporter.map((s) => [s.key, s.count]) });
        tables.push({ title: "Pledges over time", columns: [`Period start (${d.unit})`, "Pledges"], rows: d.series.map((s) => [s.bucket.slice(0, 10), s.count]) });
        notes = [
          "A pledge is a promise to give. Pledged and outstanding values are not money received.",
          "Fulfilled value is the amount staff have recorded as received against each pledge.",
          "Fulfilment rate: pledges made in the period that are now marked Fulfilled, as a share of all pledges made in the period.",
          "Pledged value leaves out cancelled and expired pledges. Outstanding value covers New, Contacted, Confirmed and Partially fulfilled pledges.",
        ];
      }
      break;
    }
    case "admin": {
      const a = await svc.adminActivity(r);
      summary = [
        { label: "Administrative actions", value: num(a.totals.actions) },
        { label: "Content created", value: num(a.totals.contentCreated) },
        { label: "Articles published", value: num(a.totals.articlesPublished) },
        { label: "Page content updated", value: num(a.totals.pagesUpdated) },
        { label: "Board member profile changes", value: num(a.totals.boardChanges) },
        { label: "Media uploaded", value: num(a.totals.mediaUploaded) },
        { label: "Settings changes", value: num(a.totals.settingsChanges) },
        { label: "New CMS accounts", value: num(a.totals.newAccounts) },
      ];
      tables.push({ title: "By administrator", columns: ["Administrator", "Actions"], rows: a.byActor.map((x) => [x.key, x.count]) });
      tables.push({ title: "By action", columns: ["Action", "Count"], rows: a.byAction.map((x) => [x.key, x.count]) });
      tables.push({ title: "Recent activity", columns: ["Time", "Administrator", "Action", "Item"], rows: a.recent.map((x) => [x.at?.slice(0, 16).replace("T", " ") ?? "", x.actor, x.action, x.label ?? ""]) });
      notes = ["Taken from the CMS audit log. The recent activity table lists the latest 25 actions in the period."];
      break;
    }
  }
  const applied = [
    type === "content" && filters.contentType ? `Content type: ${filters.contentType}` : null,
    type === "focus" && filters.focusArea ? `Focus area: ${area(filters.focusArea)}` : null,
    type === "enquiries" && filters.status ? `Enquiry list status: ${label(filters.status)}` : null,
  ].filter(Boolean) as string[];
  if (applied.length) notes = [`Filters applied: ${applied.join("; ")}.`, ...notes];
  return { ...base, summary, tables, notes };
}
