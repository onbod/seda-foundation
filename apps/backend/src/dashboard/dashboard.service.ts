import { Inject, Injectable } from "@nestjs/common";
import { sql } from "drizzle-orm";
import type { Database } from "@dbc/database";
import { DB } from "../database/database.module";

type Row = Record<string, unknown>;

export interface ActivityItem {
  id: string;
  kind: string;
  title: string;
  detail: string | null;
  actor: string | null;
  at: string;
}

function rowsOf(result: unknown): Row[] {
  const r = result as { rows?: Row[] };
  return Array.isArray(r.rows) ? r.rows : (result as Row[]);
}

const n = (v: unknown) => Number(v ?? 0);

/** Human wording for audit actions, e.g. "news.created" → "News article created". */
const RESOURCE_LABELS: Record<string, string> = {
  news: "News article",
  story: "Story",
  program: "Programme",
  community: "Community",
  partner: "Partner",
  campaign: "Campaign",
  media: "Media file",
  user: "User",
  settings: "Website settings",
  impact_metric: "Impact metric",
  board_member: "Board member",
  gallery_photo: "Gallery photo",
  hero_slide: "Hero slide",
  news_comment: "News comment",
};

function describe(action: string): { kind: string; title: string } {
  const [resource, verb = "updated"] = action.split(".");
  const label = RESOURCE_LABELS[resource] ?? resource.replace(/_/g, " ");
  const words: Record<string, string> = {
    created: "added",
    updated: "updated",
    deleted: "deleted",
    uploaded: "uploaded",
    duplicated: "duplicated",
    password_changed: "password changed",
    update_added: "update posted",
    update_deleted: "update deleted",
  };
  return { kind: resource, title: `${label} ${words[verb] ?? verb.replace(/_/g, " ")}` };
}

/** A short label from an audit entry's stored values (title, name, …), never raw JSON. */
function labelOf(value: unknown): string | null {
  if (!value || typeof value !== "object") return null;
  const v = value as Record<string, unknown>;
  for (const key of ["title", "name", "alt", "label", "filename", "originalName"]) {
    if (typeof v[key] === "string" && v[key]) return String(v[key]).slice(0, 120);
  }
  return null;
}

@Injectable()
export class DashboardService {
  constructor(@Inject(DB) private db: Database) {}

  async stats() {
    const [row] = rowsOf(
      await this.db.execute(sql`
        select
          (select count(*) from news)::int as news_total,
          (select count(*) from news where status = 'PUBLISHED')::int as news_published,
          (select count(*) from news where status = 'PUBLISHED' and published_at >= date_trunc('month', now()))::int as news_published_month,
          (select count(*) from board_members)::int as board_total,
          (select count(*) from board_members where is_active)::int as board_active,
          (select count(*) from board_members where updated_at >= now() - interval '7 days')::int as board_changed_week,
          (select count(*) from contact_messages where not is_read and archived_at is null)::int as enquiries_unread,
          (select count(*) from contact_messages where created_at >= now() - interval '7 days')::int as enquiries_week,
          (select count(*) from pledges where status = 'NEW')::int as pledges_new,
          (select count(*) from contact_messages where status = 'NEW' and archived_at is null and subject ilike '%donat%')::int as donations_pending,
          (select count(*) from hero_slides)::int as hero_slides,
          (select count(*) from gallery_photos)::int as gallery_photos,
          (select count(*) from stories where status = 'PUBLISHED')::int as stories_published,
          (select count(*) from audit_logs
             where resource in ('hero_slide', 'gallery_photo', 'story', 'settings', 'impact_metric')
               and created_at >= now() - interval '7 days')::int as page_content_changed_week
      `),
    );
    return {
      news: { total: n(row.news_total), published: n(row.news_published), publishedThisMonth: n(row.news_published_month) },
      board: { total: n(row.board_total), active: n(row.board_active), changedThisWeek: n(row.board_changed_week) },
      enquiries: { unread: n(row.enquiries_unread), thisWeek: n(row.enquiries_week), newPledges: n(row.pledges_new) },
      donations: { pending: n(row.donations_pending) },
      pageContent: {
        heroSlides: n(row.hero_slides),
        galleryPhotos: n(row.gallery_photos),
        publishedStories: n(row.stories_published),
        changedThisWeek: n(row.page_content_changed_week),
      },
    };
  }

  /** Newest audit-log entries merged with newly received enquiries and pledges. */
  async activity(limit: number): Promise<ActivityItem[]> {
    const [audit, messages, pledges] = await Promise.all([
      this.db.execute(sql`
        select a.id, a.action, a.new_value, a.old_value, a.created_at, u.name as actor
        from audit_logs a left join users u on u.id = a.user_id
        order by a.created_at desc limit ${limit}
      `),
      this.db.execute(sql`
        select id, subject, created_at from contact_messages order by created_at desc limit ${limit}
      `),
      this.db.execute(sql`
        select id, frequency, created_at from pledges order by created_at desc limit ${limit}
      `),
    ]);

    const items: ActivityItem[] = [
      ...rowsOf(audit).map((r) => {
        const { kind, title } = describe(String(r.action));
        return {
          id: `audit-${r.id}`,
          kind,
          title,
          detail: labelOf(r.new_value) ?? labelOf(r.old_value),
          actor: (r.actor as string | null) ?? null,
          at: new Date(r.created_at as string).toISOString(),
        };
      }),
      ...rowsOf(messages).map((r) => ({
        id: `msg-${r.id}`,
        kind: "enquiry",
        title: "New enquiry received",
        detail: String(r.subject ?? "").slice(0, 120) || null,
        actor: null,
        at: new Date(r.created_at as string).toISOString(),
      })),
      ...rowsOf(pledges).map((r) => ({
        id: `pledge-${r.id}`,
        kind: "pledge",
        title: "New pledge received",
        detail: r.frequency ? `${String(r.frequency).replace(/_/g, " ").toLowerCase()} pledge` : null,
        actor: null,
        at: new Date(r.created_at as string).toISOString(),
      })),
    ];
    return items.sort((a, b) => b.at.localeCompare(a.at)).slice(0, limit);
  }
}
