import { Inject, Injectable } from "@nestjs/common";
import { sql, type SQL } from "drizzle-orm";
import type { Database } from "@dbc/database";
import { DB } from "../database/database.module";
import { SOURCES } from "./classify";
import { bucketOf, bucketSeries, change, endOf, previousOf, startOf, within, type Range, type Unit } from "./range";

type Row = Record<string, unknown>;
const rowsOf = (result: unknown): Row[] => {
  const r = result as { rows?: Row[] };
  return Array.isArray(r.rows) ? r.rows : (result as Row[]);
};
const n = (v: unknown) => Number(v ?? 0);
const iso = (v: unknown) => (v ? new Date(v as string).toISOString() : null);
/** Bucket timestamps come back as local wall-clock times; keep them as "YYYY-MM-DDTHH:mm". */
const local = (v: unknown) => {
  if (!v) return "";
  if (v instanceof Date) return v.toISOString().slice(0, 16);
  return String(v).replace(" ", "T").slice(0, 16);
};

/** SEDA's four official focus areas, with their public pages. */
export const FOCUS_AREAS = [
  { slug: "agriculture", name: "Agriculture" },
  { slug: "education", name: "Education" },
  { slug: "energy", name: "Energy" },
  { slug: "social-services", name: "Social Services" },
] as const;

/** The contact form's fixed subject list; anything else counts as "Other". */
export const ENQUIRY_CATEGORIES = [
  "General enquiry",
  "Partnership opportunity",
  "Volunteering and getting involved",
  "Donations and support",
  "Media enquiry",
] as const;
export const DONATION_SUBJECT = "Donations and support";

/** Titles of the website's fixed pages (everything else is looked up or shown by path). */
const PAGE_TITLES: Record<string, string> = {
  "/": "Home",
  "/about": "About Us",
  "/our-work": "Our Work",
  "/news": "News & Updates",
  "/stories": "Stories",
  "/gallery": "Gallery",
  "/contact": "Contact",
  "/donate": "Donate",
  "/get-involved": "Get Involved",
  "/impact": "Impact",
  "/child-sponsorship": "Child Sponsorship",
  "/our-work/agriculture": "Agriculture",
  "/our-work/education": "Education",
  "/our-work/energy": "Energy",
  "/our-work/social-services": "Social Services",
  "/our-work/health": "Health",
};

export interface TrafficFilter {
  source?: string;
  device?: string;
}

export type ContentType = "news" | "story" | "focus" | "page";
export interface ContentItem {
  path: string;
  title: string;
  type: ContentType;
  /** CMS record id (news and stories), for "open in CMS" links. */
  recordId: string | null;
  category: string | null;
  publishedAt: string | null;
  featured: boolean;
  views: number;
  visitors: number;
  avgEngagedMs: number;
  previousViews: number;
  change: number | null;
}

/** Simple time-limited cache for expensive aggregate queries. */
class Cache {
  private store = new Map<string, { at: number; value: unknown }>();
  constructor(private ttlMs: number, private max = 300) {}
  async get<T>(key: string, fresh: boolean, load: () => Promise<T>): Promise<T> {
    const hit = this.store.get(key);
    if (!fresh && hit && Date.now() - hit.at < this.ttlMs) return hit.value as T;
    const value = await load();
    if (this.store.size >= this.max) this.store.delete(this.store.keys().next().value as string);
    this.store.set(key, { at: Date.now(), value });
    return value;
  }
}

@Injectable()
export class AnalyticsService {
  private cache = new Cache(60_000);

  constructor(@Inject(DB) private db: Database) {}

  private async q(query: SQL): Promise<Row[]> {
    return rowsOf(await this.db.execute(query));
  }

  cached<T>(key: string, fresh: boolean, load: () => Promise<T>) {
    return this.cache.get(key, fresh, load);
  }

  // ─── Website traffic ──────────────────────────────────────────────────────

  /** Page views in [from, to], optionally limited to one device type or to sessions from one source. */
  private views(from: string, to: string, f: TrafficFilter = {}): SQL {
    const conds: SQL[] = [within(sql`v.created_at`, from, to)];
    if (f.device) conds.push(sql`v.device = ${f.device}`);
    if (f.source)
      conds.push(sql`v.session_id in (
        select e.session_id from page_views e
        where e.is_entry and e.source = ${f.source}
          and e.created_at >= ${startOf(from)} - interval '1 day' and e.created_at < ${endOf(to)})`);
    return sql`select v.* from page_views v where ${sql.join(conds, sql` and `)}`;
  }

  /** Headline traffic figures for one period. */
  async trafficTotals(from: string, to: string, f: TrafficFilter = {}) {
    const [row] = await this.q(sql`
      with v as (${this.views(from, to, f)}),
      s as (select session_id, count(*) as views, sum(engaged_ms) as engaged from v group by session_id)
      select
        (select count(*) from v)::int as views,
        (select count(distinct visitor_hash) from v)::int as visitors,
        (select count(*) from s)::int as sessions,
        (select coalesce(avg(engaged), 0) from s)::float as avg_session_ms,
        (select count(*) from s where views >= 2 or engaged >= 10000)::int as engaged_sessions,
        (select count(*) from v where engaged_ms > 0)::int as views_with_time
    `);
    const sessions = n(row.sessions);
    const engagedSessions = n(row.engaged_sessions);
    return {
      pageViews: n(row.views),
      visitors: n(row.visitors),
      sessions,
      avgSessionMs: Math.round(n(row.avg_session_ms)),
      pagesPerSession: sessions ? Math.round((n(row.views) / sessions) * 100) / 100 : null,
      engagementRate: sessions ? Math.round((engagedSessions / sessions) * 1000) / 10 : null,
      bounceRate: sessions ? Math.round(((sessions - engagedSessions) / sessions) * 1000) / 10 : null,
      /** Share of views whose time-on-page reached us (lost when a browser is closed abruptly). */
      timeCoverage: n(row.views) ? Math.round((n(row.views_with_time) / n(row.views)) * 1000) / 10 : null,
    };
  }

  /** Views, visitors and sessions per time bucket, zero-filled. */
  async trafficSeries(from: string, to: string, unit: Unit, f: TrafficFilter = {}) {
    const rows = await this.q(sql`
      with v as (${this.views(from, to, f)}),
      b as (${bucketSeries({ from, to }, unit)})
      select b.bucket, count(v.id)::int as views, count(distinct v.visitor_hash)::int as visitors,
             count(distinct v.session_id)::int as sessions
      from b left join v on ${bucketOf(sql`v.created_at`, unit)} = b.bucket
      group by b.bucket order by b.bucket
    `);
    return rows.map((r) => ({ bucket: local(r.bucket), views: n(r.views), visitors: n(r.visitors), sessions: n(r.sessions) }));
  }

  /** Sessions grouped by a column of the session's landing view (source, device, location…). */
  private async sessionsBy(column: SQL, from: string, to: string, f: TrafficFilter, limit = 20) {
    const rows = await this.q(sql`
      with v as (${this.views(from, to, f)})
      select coalesce(${column}, 'Unknown') as key, count(distinct v.session_id)::int as sessions, count(*)::int as views
      from v group by 1 order by sessions desc, key limit ${limit}
    `);
    return rows.map((r) => ({ key: String(r.key), sessions: n(r.sessions), views: n(r.views) }));
  }

  async traffic(r: Range, f: TrafficFilter, compare: boolean) {
    const prev = previousOf(r);
    const [totals, previous, series, previousSeries, sources, devices, browsers, os, countries, regions, cities, landing, referrers] =
      await Promise.all([
        this.trafficTotals(r.from, r.to, f),
        compare ? this.trafficTotals(prev.from, prev.to, f) : Promise.resolve(null),
        this.trafficSeries(r.from, r.to, r.unit, f),
        compare ? this.trafficSeries(prev.from, prev.to, r.unit, f) : Promise.resolve(null),
        this.q(sql`
          with v as (${this.views(r.from, r.to, f)})
          select source as key, count(*)::int as sessions from v where is_entry group by 1 order by 2 desc`),
        this.sessionsBy(sql`v.device`, r.from, r.to, f),
        this.sessionsBy(sql`v.browser`, r.from, r.to, f, 10),
        this.sessionsBy(sql`v.os`, r.from, r.to, f, 10),
        this.sessionsBy(sql`v.country`, r.from, r.to, f, 15),
        this.sessionsBy(sql`case when v.region is null then null else v.country || ' · ' || v.region end`, r.from, r.to, f, 15),
        this.sessionsBy(sql`case when v.city is null then null else v.country || ' · ' || v.city end`, r.from, r.to, f, 15),
        this.q(sql`
          with v as (${this.views(r.from, r.to, f)})
          select path as key, count(*)::int as sessions from v where is_entry group by 1 order by 2 desc limit 10`),
        this.q(sql`
          with v as (${this.views(r.from, r.to, f)})
          select referrer_host as key, count(*)::int as sessions from v
          where is_entry and referrer_host is not null group by 1 order by 2 desc limit 10`),
      ]);
    const bySource = new Map(sources.map((s) => [String(s.key), n(s.sessions)]));
    return {
      totals,
      previous,
      series,
      previousSeries,
      sources: SOURCES.map((s) => ({ key: s, sessions: bySource.get(s) ?? 0 })),
      devices,
      browsers,
      os,
      countries,
      regions,
      cities,
      landingPages: landing.map((l) => ({ key: String(l.key), title: PAGE_TITLES[String(l.key)] ?? String(l.key), sessions: n(l.sessions) })),
      referrers: referrers.map((l) => ({ key: String(l.key), sessions: n(l.sessions) })),
    };
  }

  // ─── Content ─────────────────────────────────────────────────────────────

  /** Every viewed path in the period with its title, type and CMS record, plus previous-period views. */
  async contentItems(r: Range): Promise<ContentItem[]> {
    const prev = previousOf(r);
    const [current, previous, newsRows, storyRows] = await Promise.all([
      this.q(sql`
        select path, count(*)::int as views, count(distinct visitor_hash)::int as visitors,
               coalesce(avg(engaged_ms) filter (where engaged_ms > 0), 0)::float as avg_engaged
        from page_views where ${within(sql`created_at`, r.from, r.to)}
        group by path order by views desc limit 1000`),
      this.q(sql`
        select path, count(*)::int as views from page_views
        where ${within(sql`created_at`, prev.from, prev.to)} group by path`),
      this.q(sql`
        select n.id, n.slug, n.title, n.published_at, n.is_featured, c.name as category
        from news n left join news_categories c on c.id = n.category_id`),
      this.q(sql`select s.id, s.slug, s.title, s.published_at from stories s`),
    ]);
    const prevViews = new Map(previous.map((p) => [String(p.path), n(p.views)]));
    const news = new Map(newsRows.map((x) => [String(x.slug), x]));
    const stories = new Map(storyRows.map((x) => [String(x.slug), x]));

    return current.map((c) => {
      const path = String(c.path);
      const base = {
        path,
        views: n(c.views),
        visitors: n(c.visitors),
        avgEngagedMs: Math.round(n(c.avg_engaged)),
        previousViews: prevViews.get(path) ?? 0,
        change: change(n(c.views), prevViews.get(path)),
      };
      const newsMatch = /^\/news\/([^/]+)$/.exec(path);
      const storyMatch = /^\/stories\/([^/]+)$/.exec(path);
      if (newsMatch && news.has(newsMatch[1])) {
        const a = news.get(newsMatch[1])!;
        return { ...base, title: String(a.title), type: "news" as const, recordId: String(a.id), category: (a.category as string) ?? null, publishedAt: iso(a.published_at), featured: !!a.is_featured };
      }
      if (storyMatch && stories.has(storyMatch[1])) {
        const s = stories.get(storyMatch[1])!;
        return { ...base, title: String(s.title), type: "story" as const, recordId: String(s.id), category: null, publishedAt: iso(s.published_at), featured: false };
      }
      const focus = FOCUS_AREAS.find((a) => path === `/our-work/${a.slug}`);
      return {
        ...base,
        title: PAGE_TITLES[path] ?? path,
        type: focus ? ("focus" as const) : ("page" as const),
        recordId: null,
        category: focus ? focus.name : null,
        publishedAt: null,
        featured: false,
      };
    });
  }

  async content(r: Range, filter: { type?: string; category?: string; page: number; pageSize: number }) {
    const all = await this.contentItems(r);
    const items = all.filter(
      (i) => (!filter.type || i.type === filter.type) && (!filter.category || i.category === filter.category),
    );
    const start = (filter.page - 1) * filter.pageSize;
    const categories = [...new Set(all.map((i) => i.category).filter(Boolean))] as string[];
    return {
      total: items.length,
      page: filter.page,
      pageSize: filter.pageSize,
      items: items.slice(start, start + filter.pageSize),
      categories: categories.sort(),
      mostViewedArticle: all.find((i) => i.type === "news") ?? null,
      mostViewedPage: all.find((i) => i.type !== "news" && i.type !== "story") ?? null,
      byType: (["page", "focus", "news", "story"] as const).map((t) => ({
        key: t,
        views: all.filter((i) => i.type === t).reduce((s, i) => s + i.views, 0),
      })),
    };
  }

  // ─── News & Updates ──────────────────────────────────────────────────────

  async news(r: Range) {
    const unit: Unit = r.unit === "hour" ? "day" : r.unit;
    const items = (await this.contentItems(r)).filter((i) => i.type === "news");
    const [counts, leastViewed, sources, publications, readership] = await Promise.all([
      this.q(sql`
        select count(*) filter (where status = 'PUBLISHED' and published_at < ${endOf(r.to)})::int as published_total,
               count(*) filter (where status = 'PUBLISHED' and ${within(sql`published_at`, r.from, r.to)})::int as published_in_period,
               count(*) filter (where status = 'PUBLISHED' and is_featured)::int as featured
        from news`),
      this.q(sql`
        select n.id, n.title, n.slug, n.published_at, count(v.id)::int as views
        from news n
        left join page_views v on v.path = '/news/' || n.slug and ${within(sql`v.created_at`, r.from, r.to)}
        where n.status = 'PUBLISHED' and n.published_at < ${endOf(r.to)}
        group by n.id order by views asc, n.published_at desc limit 10`),
      this.q(sql`
        select coalesce(e.source, 'direct') as key, count(*)::int as views
        from page_views v
        left join page_views e on e.session_id = v.session_id and e.is_entry
        where v.path like '/news/%' and ${within(sql`v.created_at`, r.from, r.to)}
        group by 1 order by 2 desc`),
      this.q(sql`
        with b as (${bucketSeries(r, unit)})
        select b.bucket, count(n.id)::int as published
        from b left join news n on n.status = 'PUBLISHED' and ${within(sql`n.published_at`, r.from, r.to)}
          and ${bucketOf(sql`n.published_at`, unit)} = b.bucket
        group by b.bucket order by b.bucket`),
      this.q(sql`
        with b as (${bucketSeries(r, unit)})
        select b.bucket, count(v.id)::int as views
        from b left join page_views v on v.path like '/news/%' and ${within(sql`v.created_at`, r.from, r.to)}
          and ${bucketOf(sql`v.created_at`, unit)} = b.bucket
        group by b.bucket order by b.bucket`),
    ]);
    const byCategory = new Map<string, { views: number; articles: number }>();
    for (const i of items) {
      const k = i.category ?? "Uncategorised";
      const c = byCategory.get(k) ?? { views: 0, articles: 0 };
      c.views += i.views;
      c.articles += 1;
      byCategory.set(k, c);
    }
    const featured = items.filter((i) => i.featured);
    const regular = items.filter((i) => !i.featured);
    const avg = (xs: ContentItem[]) => (xs.length ? Math.round(xs.reduce((s, i) => s + i.views, 0) / xs.length) : null);
    const withTime = items.filter((i) => i.avgEngagedMs > 0);
    return {
      totalViews: items.reduce((s, i) => s + i.views, 0),
      publishedTotal: n(counts[0]?.published_total),
      publishedInPeriod: n(counts[0]?.published_in_period),
      featuredCount: n(counts[0]?.featured),
      avgEngagedMs: withTime.length ? Math.round(withTime.reduce((s, i) => s + i.avgEngagedMs, 0) / withTime.length) : null,
      popular: items.slice(0, 10),
      leastViewed: leastViewed.map((x) => ({ recordId: String(x.id), title: String(x.title), path: `/news/${x.slug}`, publishedAt: iso(x.published_at), views: n(x.views) })),
      byCategory: [...byCategory.entries()].map(([key, v]) => ({ key, ...v })).sort((a, b) => b.views - a.views),
      sources: sources.map((s) => ({ key: String(s.key), views: n(s.views) })),
      featured: { articles: featured.length, avgViews: avg(featured), otherArticles: regular.length, otherAvgViews: avg(regular) },
      unit,
      publications: publications.map((p) => ({ bucket: local(p.bucket), published: n(p.published) })),
      readership: readership.map((p) => ({ bucket: local(p.bucket), views: n(p.views) })),
    };
  }

  // ─── Focus areas ─────────────────────────────────────────────────────────

  async focusAreas(r: Range, includePledges: boolean) {
    const unit: Unit = r.unit === "hour" ? "day" : r.unit;
    const prev = previousOf(r);
    const areas = await Promise.all(
      FOCUS_AREAS.map(async (a) => {
        const pagePath = `/our-work/${a.slug}`;
        const [[views], [prevViews], [articles], [programmes], [pledges], trend] = await Promise.all([
          this.q(sql`select count(*)::int as views, count(distinct visitor_hash)::int as visitors from page_views
                     where (path = ${pagePath} or path like ${pagePath + "/%"}) and ${within(sql`created_at`, r.from, r.to)}`),
          this.q(sql`select count(*)::int as views from page_views
                     where (path = ${pagePath} or path like ${pagePath + "/%"}) and ${within(sql`created_at`, prev.from, prev.to)}`),
          this.q(sql`
            select count(distinct n.id)::int as articles, count(v.id)::int as article_views
            from news n
            join news_categories c on c.id = n.category_id and lower(c.name) = lower(${a.name})
            left join page_views v on v.path = '/news/' || n.slug and ${within(sql`v.created_at`, r.from, r.to)}
            where n.status = 'PUBLISHED'`),
          this.q(sql`select count(*)::int as programmes from programs where is_active and lower(category) = lower(${a.name})`),
          includePledges
            ? this.q(sql`
                select count(*)::int as pledges,
                       count(*) filter (where pledge_type = 'IN_KIND')::int as in_kind
                from pledges where focus_area = ${a.slug} and ${within(sql`created_at`, r.from, r.to)}`)
            : Promise.resolve([{}] as Row[]),
          this.q(sql`
            with b as (${bucketSeries(r, unit)})
            select b.bucket, count(v.id)::int as views
            from b left join page_views v on (v.path = ${pagePath} or v.path like ${pagePath + "/%"})
              and ${within(sql`v.created_at`, r.from, r.to)} and ${bucketOf(sql`v.created_at`, unit)} = b.bucket
            group by b.bucket order by b.bucket`),
        ]);
        return {
          slug: a.slug,
          name: a.name,
          pageViews: n(views?.views),
          visitors: n(views?.visitors),
          previousPageViews: n(prevViews?.views),
          change: change(n(views?.views), n(prevViews?.views)),
          articles: n(articles?.articles),
          articleViews: n(articles?.article_views),
          activeProgrammes: n(programmes?.programmes),
          pledges: includePledges ? n(pledges?.pledges) : null,
          inKindPledges: includePledges ? n(pledges?.in_kind) : null,
          trend: trend.map((t) => ({ bucket: local(t.bucket), views: n(t.views) })),
        };
      }),
    );
    let pledgeValues: { area: string; currency: string; pledged: number }[] | null = null;
    if (includePledges) {
      const rows = await this.q(sql`
        select focus_area, currency, coalesce(sum(amount), 0)::float as pledged
        from pledges where pledge_type = 'FINANCIAL' and focus_area is not null
          and status not in ('CANCELLED', 'EXPIRED') and ${within(sql`created_at`, r.from, r.to)}
        group by 1, 2`);
      pledgeValues = rows.map((x) => ({ area: String(x.focus_area), currency: String(x.currency), pledged: n(x.pledged) }));
    }
    return { unit, areas, pledgeValues };
  }

  // ─── Enquiries ───────────────────────────────────────────────────────────

  private readonly categorySql = sql`case when subject in (${sql.join(
    ENQUIRY_CATEGORIES.map((c) => sql`${c}`),
    sql`, `,
  )}) then subject else 'Other' end`;

  async enquiryTotals(from: string, to: string) {
    const [row] = await this.q(sql`
      select count(*)::int as total,
             count(*) filter (where status = 'NEW')::int as new,
             count(*) filter (where not is_read)::int as unread,
             count(*) filter (where is_read)::int as read,
             count(*) filter (where replied_at is not null or status = 'REPLIED')::int as replied,
             count(*) filter (where archived_at is not null)::int as archived,
             count(*) filter (where subject = ${DONATION_SUBJECT})::int as donation_enquiries
      from contact_messages where ${within(sql`created_at`, from, to)}`);
    return {
      total: n(row.total),
      new: n(row.new),
      unread: n(row.unread),
      read: n(row.read),
      replied: n(row.replied),
      archived: n(row.archived),
      donationEnquiries: n(row.donation_enquiries),
    };
  }

  async enquiries(r: Range, compare: boolean) {
    const unit: Unit = r.unit === "hour" ? "day" : r.unit;
    const prev = previousOf(r);
    const twelveMonthsFrom = `${Number(r.to.slice(0, 4)) - 1}-${r.to.slice(5, 7)}-01`;
    const [totals, previous, byStatus, byCategory, series, monthly, [response], recent] = await Promise.all([
      this.enquiryTotals(r.from, r.to),
      compare ? this.enquiryTotals(prev.from, prev.to) : Promise.resolve(null),
      this.q(sql`select status as key, count(*)::int as count from contact_messages
                 where ${within(sql`created_at`, r.from, r.to)} group by 1 order by 2 desc`),
      this.q(sql`select ${this.categorySql} as key, count(*)::int as count from contact_messages
                 where ${within(sql`created_at`, r.from, r.to)} group by 1 order by 2 desc`),
      this.q(sql`
        with b as (${bucketSeries(r, unit)})
        select b.bucket, count(m.id)::int as count
        from b left join contact_messages m on ${within(sql`m.created_at`, r.from, r.to)} and ${bucketOf(sql`m.created_at`, unit)} = b.bucket
        group by b.bucket order by b.bucket`),
      this.q(sql`
        with b as (${bucketSeries({ from: twelveMonthsFrom, to: r.to }, "month")})
        select b.bucket, count(m.id)::int as count
        from b left join contact_messages m on ${within(sql`m.created_at`, twelveMonthsFrom, r.to)} and ${bucketOf(sql`m.created_at`, "month")} = b.bucket
        group by b.bucket order by b.bucket`),
      this.q(sql`
        select count(*)::int as replied,
               avg(extract(epoch from replied_at - created_at))::float as avg_s,
               percentile_cont(0.5) within group (order by extract(epoch from replied_at - created_at))::float as median_s
        from contact_messages
        where replied_at is not null and replied_at >= created_at and ${within(sql`created_at`, r.from, r.to)}`),
      this.q(sql`
        select id, created_at, ${this.categorySql} as category, status, is_read, replied_at is not null as replied,
               archived_at is not null as archived
        from contact_messages where ${within(sql`created_at`, r.from, r.to)}
        order by created_at desc limit 50`),
    ]);
    return {
      totals,
      previous,
      byStatus: byStatus.map((x) => ({ key: String(x.key), count: n(x.count) })),
      byCategory: byCategory.map((x) => ({ key: String(x.key), count: n(x.count) })),
      unit,
      series: series.map((x) => ({ bucket: local(x.bucket), count: n(x.count) })),
      monthly: monthly.map((x) => ({ bucket: local(x.bucket), count: n(x.count) })),
      response: {
        replied: n(response?.replied),
        avgSeconds: response?.avg_s == null ? null : Math.round(n(response.avg_s)),
        medianSeconds: response?.median_s == null ? null : Math.round(n(response.median_s)),
      },
      // Metadata only: never names, email addresses or message text.
      recent: recent.map((x) => ({
        id: String(x.id),
        createdAt: iso(x.created_at),
        category: String(x.category),
        status: String(x.status),
        isRead: !!x.is_read,
        replied: !!x.replied,
        archived: !!x.archived,
      })),
    };
  }

  // ─── Donations & pledges ─────────────────────────────────────────────────

  async pledgeTotals(from: string, to: string) {
    const [row] = await this.q(sql`
      select count(*)::int as total,
             count(*) filter (where status = 'FULFILLED')::int as fulfilled
      from pledges where ${within(sql`created_at`, from, to)}`);
    const total = n(row.total);
    return { total, fulfilled: n(row.fulfilled), fulfilmentRate: total ? Math.round((n(row.fulfilled) / total) * 1000) / 10 : null };
  }

  async fundraising(r: Range, compare: boolean) {
    const unit: Unit = r.unit === "hour" ? "day" : r.unit;
    const prev = previousOf(r);
    const inRange = within(sql`created_at`, r.from, r.to);
    const [donationEnquiries, prevDonationEnquiries, pledgeTotals, prevPledgeTotals, byStatus, values, byArea, byType, bySupporter, series, [online]] =
      await Promise.all([
        this.q(sql`select count(*)::int as c from contact_messages where subject = ${DONATION_SUBJECT} and ${inRange}`),
        compare
          ? this.q(sql`select count(*)::int as c from contact_messages where subject = ${DONATION_SUBJECT} and ${within(sql`created_at`, prev.from, prev.to)}`)
          : Promise.resolve(null),
        this.pledgeTotals(r.from, r.to),
        compare ? this.pledgeTotals(prev.from, prev.to) : Promise.resolve(null),
        this.q(sql`select status as key, count(*)::int as count from pledges where ${inRange} group by 1 order by 2 desc`),
        this.q(sql`
          select currency,
                 coalesce(sum(amount) filter (where status not in ('CANCELLED', 'EXPIRED')), 0)::float as pledged,
                 coalesce(sum(fulfilled_amount), 0)::float as fulfilled,
                 coalesce(sum(greatest(amount - fulfilled_amount, 0))
                   filter (where status in ('NEW', 'CONTACTED', 'CONFIRMED', 'PARTIALLY_FULFILLED')), 0)::float as outstanding
          from pledges where pledge_type = 'FINANCIAL' and ${inRange} group by currency order by currency`),
        this.q(sql`select coalesce(focus_area, 'unspecified') as key, count(*)::int as count from pledges where ${inRange} group by 1 order by 2 desc`),
        this.q(sql`select pledge_type as key, count(*)::int as count from pledges where ${inRange} group by 1 order by 2 desc`),
        this.q(sql`select case when coalesce(organisation, '') = '' then 'Individual' else 'Organisation' end as key,
                          count(*)::int as count from pledges where ${inRange} group by 1 order by 2 desc`),
        this.q(sql`
          with b as (${bucketSeries(r, unit)})
          select b.bucket, count(p.id)::int as count
          from b left join pledges p on ${within(sql`p.created_at`, r.from, r.to)} and ${bucketOf(sql`p.created_at`, unit)} = b.bucket
          group by b.bucket order by b.bucket`),
        // Online donations would be recorded here by a payment integration.
        this.q(sql`select count(*)::int as total,
                          count(*) filter (where status = 'SUCCESSFUL')::int as successful
                   from donations where ${inRange}`),
      ]);
    return {
      donationEnquiries: n(donationEnquiries[0]?.c),
      previousDonationEnquiries: prevDonationEnquiries ? n(prevDonationEnquiries[0]?.c) : null,
      pledges: pledgeTotals,
      previousPledges: prevPledgeTotals,
      byStatus: byStatus.map((x) => ({ key: String(x.key), count: n(x.count) })),
      values: values.map((x) => ({ currency: String(x.currency), pledged: n(x.pledged), fulfilled: n(x.fulfilled), outstanding: n(x.outstanding) })),
      byFocusArea: byArea.map((x) => ({ key: String(x.key), count: n(x.count) })),
      byType: byType.map((x) => ({ key: String(x.key), count: n(x.count) })),
      bySupporter: bySupporter.map((x) => ({ key: String(x.key), count: n(x.count) })),
      unit,
      series: series.map((x) => ({ bucket: local(x.bucket), count: n(x.count) })),
      onlineDonations: { recorded: n(online?.total), successful: n(online?.successful) },
    };
  }

  // ─── Administrator activity ──────────────────────────────────────────────

  async adminActivity(r: Range) {
    const unit: Unit = r.unit === "hour" ? "day" : r.unit;
    const inRange = within(sql`a.created_at`, r.from, r.to);
    const [[counts], byActor, byAction, series, recent] = await Promise.all([
      this.q(sql`
        select count(*)::int as total,
               count(*) filter (where a.action like '%.created')::int as created,
               count(*) filter (where a.resource in ('hero_slide', 'gallery_photo', 'gallery_album', 'impact_metric', 'program', 'partner', 'community', 'story') and a.action like '%.updated')::int as pages_updated,
               count(*) filter (where a.resource = 'board_member')::int as board_changes,
               count(*) filter (where a.action = 'media.uploaded')::int as media_uploaded,
               count(*) filter (where a.resource = 'settings')::int as settings_changes,
               count(*) filter (where a.action = 'user.created')::int as new_accounts
        from audit_logs a where ${inRange}`),
      this.q(sql`
        select coalesce(u.name, 'Deleted user') as key, count(*)::int as count
        from audit_logs a left join users u on u.id = a.user_id where ${inRange}
        group by 1 order by 2 desc limit 15`),
      this.q(sql`select a.action as key, count(*)::int as count from audit_logs a where ${inRange} group by 1 order by 2 desc limit 20`),
      this.q(sql`
        with b as (${bucketSeries(r, unit)})
        select b.bucket, count(a.id)::int as count
        from b left join audit_logs a on ${inRange} and ${bucketOf(sql`a.created_at`, unit)} = b.bucket
        group by b.bucket order by b.bucket`),
      this.q(sql`
        select a.id, a.created_at, a.action, a.resource, a.resource_id, coalesce(u.name, 'Deleted user') as actor,
               coalesce(a.new_value ->> 'title', a.new_value ->> 'name', a.old_value ->> 'title', a.old_value ->> 'name') as label
        from audit_logs a left join users u on u.id = a.user_id where ${inRange}
        order by a.created_at desc limit 25`),
    ]);
    const [articles] = await this.q(sql`
      select count(*)::int as c from news where status = 'PUBLISHED' and ${within(sql`published_at`, r.from, r.to)}`);
    return {
      totals: {
        actions: n(counts?.total),
        contentCreated: n(counts?.created),
        articlesPublished: n(articles?.c),
        pagesUpdated: n(counts?.pages_updated),
        boardChanges: n(counts?.board_changes),
        mediaUploaded: n(counts?.media_uploaded),
        settingsChanges: n(counts?.settings_changes),
        newAccounts: n(counts?.new_accounts),
      },
      byActor: byActor.map((x) => ({ key: String(x.key), count: n(x.count) })),
      byAction: byAction.map((x) => ({ key: String(x.key), count: n(x.count) })),
      unit,
      series: series.map((x) => ({ bucket: local(x.bucket), count: n(x.count) })),
      recent: recent.map((x) => ({
        id: String(x.id),
        at: iso(x.created_at),
        action: String(x.action),
        resource: String(x.resource),
        resourceId: (x.resource_id as string) ?? null,
        actor: String(x.actor),
        label: x.label ? String(x.label).slice(0, 120) : null,
      })),
    };
  }
}
