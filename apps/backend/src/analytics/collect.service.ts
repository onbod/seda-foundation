import { Inject, Injectable, Logger } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { and, desc, eq, gt, lt, sql } from "drizzle-orm";
import { analyticsSalts, pageViews } from "@dbc/database/schema";
import type { Database } from "@dbc/database";
import { z } from "zod";
import { DB } from "../database/database.module";
import { browserOf, deviceOf, isBot, osOf, referrerHostOf, sourceOf } from "./classify";

const SESSION_GAP_MS = 30 * 60 * 1000;
/** Raw page views are kept for 13 months, then deleted. */
const RETENTION_DAYS = 400;
const MAX_ENGAGED_MS = 30 * 60 * 1000;

export const viewSchema = z.object({
  id: z.string().uuid(),
  path: z
    .string()
    .min(1)
    .max(500)
    .regex(/^\/[^?#\s]*$/, "path must be a pathname"),
  referrer: z.string().max(1000).optional(),
  utmSource: z.string().max(100).optional(),
  utmMedium: z.string().max(100).optional(),
});
export const engageSchema = z.object({
  id: z.string().uuid(),
  ms: z.number().int().min(0).max(24 * 60 * 60 * 1000),
});

export interface RequestMeta {
  ua: string;
  ip: string;
  origin?: string;
  accessToken?: string;
  country?: string;
  region?: string;
  city?: string;
}

/** Paths that aren't public website pages (the CMS, the API, files). */
const IGNORED_PATH = /^\/(cms|api|uploads|_next)(\/|$)|\.[a-z0-9]{2,5}$/i;

@Injectable()
export class CollectService {
  private readonly log = new Logger(CollectService.name);
  private lastPurge = 0;

  constructor(
    @Inject(DB) private db: Database,
    private jwt: JwtService,
  ) {}

  /** True when the request comes from someone signed in to the CMS (staff traffic isn't counted). */
  private isStaff(token?: string): boolean {
    if (!token) return false;
    try {
      this.jwt.verify(token);
      return true;
    } catch {
      return false;
    }
  }

  private async saltFor(day: string): Promise<string> {
    await this.db
      .insert(analyticsSalts)
      .values({ day, salt: randomBytes(32).toString("hex") })
      .onConflictDoNothing({ target: analyticsSalts.day });
    const [row] = await this.db.select().from(analyticsSalts).where(eq(analyticsSalts.day, day)).limit(1);
    return row.salt;
  }

  /** Records one page view. Returns whether it was counted (for tests and logs only). */
  async recordView(input: z.infer<typeof viewSchema>, meta: RequestMeta): Promise<{ counted: boolean; reason?: string }> {
    if (isBot(meta.ua)) return { counted: false, reason: "bot" };
    if (IGNORED_PATH.test(input.path)) return { counted: false, reason: "path" };
    if (this.isStaff(meta.accessToken)) return { counted: false, reason: "staff" };

    const now = new Date();
    const day = now.toISOString().slice(0, 10);
    const salt = await this.saltFor(day);
    const visitorHash = createHash("sha256").update(`${salt}|${meta.ip}|${meta.ua}`).digest("hex");

    // Same visitor within 30 minutes of their last view: same session.
    const [last] = await this.db
      .select({ sessionId: pageViews.sessionId })
      .from(pageViews)
      .where(and(eq(pageViews.visitorHash, visitorHash), gt(pageViews.createdAt, new Date(now.getTime() - SESSION_GAP_MS))))
      .orderBy(desc(pageViews.createdAt))
      .limit(1);

    let ownHost: string | undefined;
    try {
      ownHost = meta.origin ? new URL(meta.origin).hostname : undefined;
    } catch {}
    const referrerHost = referrerHostOf(input.referrer, ownHost);

    const inserted = await this.db
      .insert(pageViews)
      .values({
        id: input.id,
        path: input.path.replace(/\/+$/, "") || "/",
        visitorHash,
        sessionId: last?.sessionId ?? randomUUID(),
        isEntry: !last,
        source: sourceOf(referrerHost, input.utmMedium, input.utmSource),
        referrerHost,
        device: deviceOf(meta.ua),
        browser: browserOf(meta.ua),
        os: osOf(meta.ua),
        country: meta.country && /^[A-Z]{2}$/.test(meta.country) ? meta.country : null,
        region: meta.region?.slice(0, 100) || null,
        city: meta.city?.slice(0, 100) || null,
      })
      .onConflictDoNothing({ target: pageViews.id })
      .returning({ id: pageViews.id });

    this.maybePurge();
    return inserted.length ? { counted: true } : { counted: false, reason: "duplicate" };
  }

  /** Stores how long a page was in view; only ever raises the value, capped at 30 minutes. */
  async recordEngagement(input: z.infer<typeof engageSchema>) {
    const ms = Math.min(input.ms, MAX_ENGAGED_MS);
    await this.db
      .update(pageViews)
      .set({ engagedMs: sql`greatest(${pageViews.engagedMs}, ${ms})` })
      .where(and(eq(pageViews.id, input.id), gt(pageViews.createdAt, new Date(Date.now() - 24 * 60 * 60 * 1000))));
  }

  /** At most once a day per server instance: delete expired page views and old salts. */
  private maybePurge() {
    if (Date.now() - this.lastPurge < 24 * 60 * 60 * 1000) return;
    this.lastPurge = Date.now();
    const cutoff = new Date(Date.now() - RETENTION_DAYS * 24 * 60 * 60 * 1000);
    const saltCutoff = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    Promise.all([
      this.db.delete(pageViews).where(lt(pageViews.createdAt, cutoff)),
      this.db.delete(analyticsSalts).where(lt(analyticsSalts.day, saltCutoff)),
    ]).catch((err) => this.log.warn(`Analytics clean-up failed: ${err}`));
  }
}
