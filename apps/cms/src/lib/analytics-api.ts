import { apiFetch, ApiError, refreshSession } from "./api";

/** Reports use Sierra Leone time (GMT, no daylight saving), the same as the API. */
export const REPORT_TZ = "Africa/Freetown";
export const TZ_LABEL = "Sierra Leone time (GMT)";

export type Preset = "today" | "yesterday" | "7d" | "30d" | "90d" | "month" | "lastMonth" | "year" | "custom";
export const PRESETS: { value: Preset; label: string }[] = [
  { value: "today", label: "Today" },
  { value: "yesterday", label: "Yesterday" },
  { value: "7d", label: "Last 7 days" },
  { value: "30d", label: "Last 30 days" },
  { value: "90d", label: "Last 90 days" },
  { value: "month", label: "This month" },
  { value: "lastMonth", label: "Last month" },
  { value: "year", label: "This year" },
  { value: "custom", label: "Custom range" },
];

const DAY = 86_400_000;
const d = (s: string) => new Date(`${s}T00:00:00Z`);
const f = (x: Date) => x.toISOString().slice(0, 10);

export function todayLocal(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: REPORT_TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}

/** Inclusive from/to dates for a preset ("Last 7 days" includes today). */
export function presetRange(p: Preset, custom?: { from: string; to: string }): { from: string; to: string } {
  const t = todayLocal();
  const back = (days: number) => f(new Date(d(t).getTime() - days * DAY));
  switch (p) {
    case "today": return { from: t, to: t };
    case "yesterday": return { from: back(1), to: back(1) };
    case "7d": return { from: back(6), to: t };
    case "30d": return { from: back(29), to: t };
    case "90d": return { from: back(89), to: t };
    case "month": return { from: `${t.slice(0, 7)}-01`, to: t };
    case "lastMonth": {
      const firstThis = d(`${t.slice(0, 7)}-01`);
      const lastPrev = new Date(firstThis.getTime() - DAY);
      return { from: `${f(lastPrev).slice(0, 7)}-01`, to: f(lastPrev) };
    }
    case "year": return { from: `${t.slice(0, 4)}-01-01`, to: t };
    case "custom": return custom ?? { from: back(29), to: t };
  }
}

export interface RangeMeta {
  range: { from: string; to: string; days: number; prevFrom: string; prevTo: string; unit: "hour" | "day" | "week" | "month" };
  timezone: string;
  generatedAt: string;
}
export interface TrafficTotals {
  pageViews: number;
  visitors: number;
  sessions: number;
  avgSessionMs: number;
  pagesPerSession: number | null;
  engagementRate: number | null;
  bounceRate: number | null;
  timeCoverage: number | null;
}
export interface SeriesPoint { bucket: string; views: number; visitors: number; sessions: number }
export interface Keyed { key: string; sessions: number; views?: number }
export interface ContentItem {
  path: string; title: string; type: "news" | "story" | "focus" | "page"; recordId: string | null; category: string | null;
  publishedAt: string | null; featured: boolean; views: number; visitors: number; avgEngagedMs: number; previousViews: number; change: number | null;
}
export interface Insight { id: string; title: string; explanation: string; period: string; figures: { label: string; value: string }[]; href: string }
export interface Counted { key: string; count: number }
export interface CountPoint { bucket: string; count: number }

export interface Overview extends RangeMeta {
  traffic: TrafficTotals;
  previousTraffic: TrafficTotals;
  series: SeriesPoint[];
  content: { newsPublished: number; newsPublishedInPeriod: number; pagesViewed: number; mostViewedArticle: ContentItem | null; mostViewedPage: ContentItem | null };
  enquiries: { current: EnquiryTotals; previous: EnquiryTotals } | null;
  donationEnquiries: { current: number; previous: number | null } | null;
  pledges: { current: number; previous: number | null } | null;
  insights: Insight[];
}
export interface Traffic extends RangeMeta {
  totals: TrafficTotals; previous: TrafficTotals; series: SeriesPoint[]; previousSeries: SeriesPoint[];
  sources: Keyed[]; devices: Keyed[]; browsers: Keyed[]; os: Keyed[]; countries: Keyed[]; regions: Keyed[]; cities: Keyed[];
  landingPages: (Keyed & { title: string })[]; referrers: Keyed[];
}
export interface Content extends RangeMeta {
  total: number; page: number; pageSize: number; items: ContentItem[]; categories: string[];
  byType: { key: string; views: number }[];
}
export interface News extends RangeMeta {
  totalViews: number; publishedTotal: number; publishedInPeriod: number; featuredCount: number; avgEngagedMs: number | null;
  popular: ContentItem[]; leastViewed: { recordId: string; title: string; path: string; publishedAt: string | null; views: number }[];
  byCategory: { key: string; views: number; articles: number }[]; sources: { key: string; views: number }[];
  featured: { articles: number; avgViews: number | null; otherArticles: number; otherAvgViews: number | null };
  unit: string; publications: { bucket: string; published: number }[]; readership: { bucket: string; views: number }[];
}
export interface FocusAreas extends RangeMeta {
  unit: string;
  areas: {
    slug: string; name: string; pageViews: number; visitors: number; previousPageViews: number; change: number | null;
    articles: number; articleViews: number; activeProgrammes: number; pledges: number | null; inKindPledges: number | null;
    trend: { bucket: string; views: number }[];
  }[];
  pledgeValues: { area: string; currency: string; pledged: number }[] | null;
}
export interface EnquiryTotals { total: number; new: number; unread: number; read: number; replied: number; archived: number; donationEnquiries: number }
export interface Enquiries extends RangeMeta {
  totals: EnquiryTotals; previous: EnquiryTotals | null; byStatus: Counted[]; byCategory: Counted[]; unit: string;
  series: CountPoint[]; monthly: CountPoint[];
  response: { replied: number; avgSeconds: number | null; medianSeconds: number | null };
  recent: { id: string; createdAt: string | null; category: string; status: string; isRead: boolean; replied: boolean; archived: boolean }[];
}
export interface Fundraising extends RangeMeta {
  donationEnquiries: number; previousDonationEnquiries: number | null;
  pledges: { total: number; fulfilled: number; fulfilmentRate: number | null };
  previousPledges: { total: number; fulfilled: number; fulfilmentRate: number | null } | null;
  byStatus: Counted[]; values: { currency: string; pledged: number; fulfilled: number; outstanding: number }[];
  byFocusArea: Counted[]; byType: Counted[]; bySupporter: Counted[]; unit: string; series: CountPoint[];
  onlineDonations: { recorded: number; successful: number };
}
export interface AdminActivity extends RangeMeta {
  totals: { actions: number; contentCreated: number; articlesPublished: number; pagesUpdated: number; boardChanges: number; mediaUploaded: number; settingsChanges: number; newAccounts: number };
  byActor: Counted[]; byAction: Counted[]; unit: string; series: CountPoint[];
  recent: { id: string; at: string | null; action: string; resource: string; resourceId: string | null; actor: string; label: string | null }[];
}
export interface ReportData {
  type: string; title: string; organisation: string; period: { from: string; to: string; timezone: string }; generatedAt: string;
  summary: { label: string; value: string }[]; tables: { title: string; columns: string[]; rows: (string | number | null)[][] }[]; notes: string[];
}

type Q = Record<string, string | number | boolean | undefined>;
const get = <T,>(path: string, params: Q) => apiFetch<T>(`/analytics/${path}`, { params: params as never });

export const analyticsApi = {
  overview: (p: Q) => get<Overview>("overview", p),
  traffic: (p: Q) => get<Traffic>("traffic", p),
  content: (p: Q) => get<Content>("content", p),
  news: (p: Q) => get<News>("news", p),
  focusAreas: (p: Q) => get<FocusAreas>("focus-areas", p),
  enquiries: (p: Q) => get<Enquiries>("enquiries", p),
  fundraising: (p: Q) => get<Fundraising>("fundraising", p),
  adminActivity: (p: Q) => get<AdminActivity>("admin-activity", p),
  report: (type: string, p: Q) => get<ReportData>(`reports/${type}`, p),
};

/** Downloads a report file (CSV or Excel) using the signed-in session. */
export async function downloadReport(type: string, format: "csv" | "xlsx", from: string, to: string) {
  const base = (process.env.NEXT_PUBLIC_API_URL ?? window.location.origin).replace(/\/+$/, "");
  const url = `${base}/api/v1/analytics/reports/${type}?format=${format}&from=${from}&to=${to}`;
  let res = await fetch(url, { credentials: "include", cache: "no-store" });
  if (res.status === 401 && (await refreshSession())) res = await fetch(url, { credentials: "include", cache: "no-store" });
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as { message?: string } | null;
    throw new ApiError(res.status, "HTTP_ERROR", body?.message ?? `Download failed (${res.status})`);
  }
  const blob = await res.blob();
  const name = /filename="([^"]+)"/.exec(res.headers.get("Content-Disposition") ?? "")?.[1] ?? `seda-${type}-report.${format}`;
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

// ─── Formatting ───────────────────────────────────────────────────────────

export const fmtNum = (x: number | null | undefined) => (x === null || x === undefined ? "—" : x.toLocaleString("en-GB"));
export function fmtDuration(ms: number | null | undefined): string {
  if (ms === null || ms === undefined) return "—";
  const s = Math.round(ms / 1000);
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ${String(s % 60).padStart(2, "0")}s`;
  const h = Math.floor(m / 60);
  if (h < 48) return `${h}h ${String(m % 60).padStart(2, "0")}m`;
  return `${Math.round(h / 24)} days`;
}
/** Percentage change, or null when there is no baseline (never "+∞%"). */
export function pctChange(cur: number | null | undefined, prev: number | null | undefined): number | null {
  if (cur === null || cur === undefined || !prev) return null;
  return Math.round(((cur - prev) / prev) * 1000) / 10;
}
export const titleCase = (s: string) => s.replace(/_/g, " ").toLowerCase().replace(/^\w/, (c) => c.toUpperCase());
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** Axis/tooltip label for a "YYYY-MM-DDTHH:mm" bucket. */
export function bucketLabel(b: string, unit: string, long = false): string {
  const [y, m, rest] = b.split("-");
  const day = Number(rest?.slice(0, 2));
  const mon = MONTHS[Number(m) - 1] ?? "";
  if (unit === "hour") return long ? `${day} ${mon}, ${b.slice(11, 16)}` : b.slice(11, 16);
  if (unit === "month") return long ? `${mon} ${y}` : `${mon}${m === "01" ? ` ${y}` : ""}`;
  if (unit === "week") return long ? `Week of ${day} ${mon} ${y}` : `${day} ${mon}`;
  return long ? `${day} ${mon} ${y}` : `${day} ${mon}`;
}
export const SOURCE_LABELS: Record<string, string> = {
  direct: "Direct", organic: "Organic search", social: "Social media", referral: "Referral", email: "Email", other: "Other",
};
export const FOCUS_NAMES: Record<string, string> = {
  agriculture: "Agriculture", education: "Education", energy: "Energy", "social-services": "Social Services", unspecified: "Not specified",
};
