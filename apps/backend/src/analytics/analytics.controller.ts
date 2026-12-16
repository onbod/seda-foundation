import { BadRequestException, Body, Controller, ForbiddenException, Get, HttpCode, Param, Post, Query, Req, Res, UseGuards } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { Throttle } from "@nestjs/throttler";
import type { Request, Response } from "express";
import { CurrentUser, Public, Roles, type AuthUser } from "../common/decorators";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { RolesGuard } from "../common/guards/roles.guard";
import { AnalyticsService } from "./analytics.service";
import { CollectService, engageSchema, viewSchema } from "./collect.service";
import { toCsv, toXlsx } from "./export";
import { buildInsights } from "./insights";
import { ADMIN_ROLES, ENQUIRY_ROLES, FINANCE_ROLES, REPORT_TYPES, VIEW_ROLES, buildReport, can, type ReportType } from "./reports";
import { parseRange, REPORT_TZ } from "./range";
import { SOURCES } from "./classify";

/** Beacons arrive as text/plain (no CORS preflight); accept that or JSON. */
function parseBody(body: unknown): unknown {
  if (typeof body === "string") {
    try {
      return JSON.parse(body);
    } catch {
      throw new BadRequestException("Invalid body");
    }
  }
  return body;
}
const header = (req: Request, name: string) => {
  const v = req.headers[name];
  const s = Array.isArray(v) ? v[0] : v;
  if (!s) return undefined;
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
};
const flag = (v?: string) => v === "1" || v === "true";
const DEVICES = ["desktop", "mobile", "tablet"];

@ApiTags("analytics")
@Controller("analytics")
export class AnalyticsController {
  constructor(
    private analytics: AnalyticsService,
    private collect: CollectService,
  ) {}

  // ─── Collection (public, from the website) ───────────────────────────────

  @Public()
  @Throttle({ default: { limit: 60, ttl: 60_000 } })
  @Post("collect")
  @HttpCode(204)
  async view(@Body() body: unknown, @Req() req: Request) {
    const parsed = viewSchema.safeParse(parseBody(body));
    if (!parsed.success) throw new BadRequestException("Invalid page view");
    await this.collect.recordView(parsed.data, {
      ua: String(req.headers["user-agent"] ?? ""),
      ip: req.ip ?? "",
      origin: header(req, "origin") ?? header(req, "referer"),
      accessToken: req.cookies?.dbc_access_token,
      country: header(req, "x-vercel-ip-country"),
      region: header(req, "x-vercel-ip-country-region"),
      city: header(req, "x-vercel-ip-city"),
    });
  }

  @Public()
  @Throttle({ default: { limit: 60, ttl: 60_000 } })
  @Post("engage")
  @HttpCode(204)
  async engage(@Body() body: unknown) {
    const parsed = engageSchema.safeParse(parseBody(body));
    if (!parsed.success) throw new BadRequestException("Invalid engagement");
    await this.collect.recordEngagement(parsed.data);
  }

  // ─── Reporting (CMS) ─────────────────────────────────────────────────────

  private meta(r: ReturnType<typeof parseRange>) {
    return { range: r, timezone: REPORT_TZ, generatedAt: new Date().toISOString() };
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...VIEW_ROLES)
  @Get("overview")
  overview(@CurrentUser() user: AuthUser, @Query("from") from?: string, @Query("to") to?: string, @Query("fresh") fresh?: string) {
    const r = parseRange(from, to);
    const seeEnquiries = can(user.roles, ENQUIRY_ROLES);
    const seeFunds = can(user.roles, FINANCE_ROLES);
    const key = `overview:${r.from}:${r.to}:${seeEnquiries}:${seeFunds}`;
    return this.analytics.cached(key, flag(fresh), async () => {
      const prev = { from: r.prevFrom, to: r.prevTo };
      const [traffic, previous, content, news, focus, enquiries, prevEnquiries, funds] = await Promise.all([
        this.analytics.trafficTotals(r.from, r.to),
        this.analytics.trafficTotals(prev.from, prev.to),
        this.analytics.content(r, { page: 1, pageSize: 500 }),
        this.analytics.news(r),
        this.analytics.focusAreas(r, false),
        seeEnquiries || seeFunds ? this.analytics.enquiryTotals(r.from, r.to) : Promise.resolve(null),
        seeEnquiries || seeFunds ? this.analytics.enquiryTotals(prev.from, prev.to) : Promise.resolve(null),
        seeFunds ? this.analytics.fundraising(r, true) : Promise.resolve(null),
      ]);
      const series = await this.analytics.trafficSeries(r.from, r.to, r.unit);
      return {
        ...this.meta(r),
        traffic,
        previousTraffic: previous,
        series,
        content: {
          newsPublished: news.publishedTotal,
          newsPublishedInPeriod: news.publishedInPeriod,
          pagesViewed: content.items.filter((i) => i.type === "page" || i.type === "focus").length,
          mostViewedArticle: content.mostViewedArticle,
          mostViewedPage: content.mostViewedPage,
        },
        enquiries: seeEnquiries ? { current: enquiries, previous: prevEnquiries } : null,
        donationEnquiries: enquiries ? { current: enquiries.donationEnquiries, previous: prevEnquiries?.donationEnquiries ?? null } : null,
        pledges: funds ? { current: funds.pledges.total, previous: funds.previousPledges?.total ?? null } : null,
        insights: buildInsights({
          range: r,
          traffic: { current: traffic, previous },
          focus: focus.areas,
          articles: news.popular.length >= 3 ? content.items.filter((i) => i.type === "news") : undefined,
          enquiries: seeEnquiries && enquiries ? { current: enquiries, previous: prevEnquiries } : undefined,
          pledges: funds ? { current: funds.pledges, previous: funds.previousPledges } : undefined,
        }),
      };
    });
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...VIEW_ROLES)
  @Get("traffic")
  traffic(@Query() q: Record<string, string>) {
    const r = parseRange(q.from, q.to);
    const f = {
      source: (SOURCES as readonly string[]).includes(q.source) ? q.source : undefined,
      device: DEVICES.includes(q.device) ? q.device : undefined,
    };
    return this.analytics.cached(`traffic:${r.from}:${r.to}:${f.source}:${f.device}`, flag(q.fresh), async () => ({
      ...this.meta(r),
      ...(await this.analytics.traffic(r, f, true)),
    }));
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...VIEW_ROLES)
  @Get("content")
  async content(@Query() q: Record<string, string>) {
    const r = parseRange(q.from, q.to);
    const type = ["news", "story", "focus", "page"].includes(q.type) ? q.type : undefined;
    const page = Math.max(1, Number(q.page) || 1);
    const pageSize = Math.min(100, Math.max(5, Number(q.pageSize) || 20));
    return { ...this.meta(r), ...(await this.analytics.content(r, { type, category: q.category || undefined, page, pageSize })) };
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...VIEW_ROLES)
  @Get("news")
  news(@Query() q: Record<string, string>) {
    const r = parseRange(q.from, q.to);
    return this.analytics.cached(`news:${r.from}:${r.to}`, flag(q.fresh), async () => ({ ...this.meta(r), ...(await this.analytics.news(r)) }));
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...VIEW_ROLES)
  @Get("focus-areas")
  focusAreas(@CurrentUser() user: AuthUser, @Query() q: Record<string, string>) {
    const r = parseRange(q.from, q.to);
    const funds = can(user.roles, FINANCE_ROLES);
    return this.analytics.cached(`focus:${r.from}:${r.to}:${funds}`, flag(q.fresh), async () => ({
      ...this.meta(r),
      ...(await this.analytics.focusAreas(r, funds)),
    }));
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...ENQUIRY_ROLES)
  @Get("enquiries")
  enquiries(@Query() q: Record<string, string>) {
    const r = parseRange(q.from, q.to);
    return this.analytics.cached(`enquiries:${r.from}:${r.to}`, flag(q.fresh), async () => ({
      ...this.meta(r),
      ...(await this.analytics.enquiries(r, true)),
    }));
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...FINANCE_ROLES)
  @Get("fundraising")
  fundraising(@Query() q: Record<string, string>) {
    const r = parseRange(q.from, q.to);
    return this.analytics.cached(`funds:${r.from}:${r.to}`, flag(q.fresh), async () => ({
      ...this.meta(r),
      ...(await this.analytics.fundraising(r, true)),
    }));
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...ADMIN_ROLES)
  @Get("admin-activity")
  adminActivity(@Query() q: Record<string, string>) {
    const r = parseRange(q.from, q.to);
    return this.analytics.cached(`admin:${r.from}:${r.to}`, flag(q.fresh), async () => ({
      ...this.meta(r),
      ...(await this.analytics.adminActivity(r)),
    }));
  }

  /** A report as JSON (for the CMS print/PDF view), CSV or Excel. */
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...VIEW_ROLES)
  @Get("reports/:type")
  async report(
    @CurrentUser() user: AuthUser,
    @Param("type") type: string,
    @Query() q: Record<string, string>,
    @Res() res: Response,
  ) {
    if (!(type in REPORT_TYPES)) throw new BadRequestException("Unknown report");
    const t = type as ReportType;
    if (!can(user.roles, REPORT_TYPES[t].roles)) throw new ForbiddenException("Your role can't open this report");
    const r = parseRange(q.from, q.to);
    const report = await buildReport(t, r, this.analytics, {
      contentType: ["page", "focus", "news", "story"].includes(q.contentType) ? q.contentType : undefined,
      focusArea: ["agriculture", "education", "energy", "social-services"].includes(q.focusArea) ? q.focusArea : undefined,
      status: ["NEW", "IN_REVIEW", "REPLIED", "CLOSED"].includes(q.status) ? q.status : undefined,
    });
    const file = `seda-${t}-report-${r.from}-to-${r.to}`;
    res.setHeader("Cache-Control", "no-store");
    if (q.format === "csv") {
      res.setHeader("Content-Type", "text/csv; charset=utf-8");
      res.setHeader("Content-Disposition", `attachment; filename="${file}.csv"`);
      res.send(toCsv(report));
      return;
    }
    if (q.format === "xlsx") {
      res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
      res.setHeader("Content-Disposition", `attachment; filename="${file}.xlsx"`);
      res.send(toXlsx(report));
      return;
    }
    // Sent directly (not through the response wrapper), in the same { success, data } shape.
    res.json({ success: true, data: report });
  }
}
