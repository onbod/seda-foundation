import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import { and, asc, count, desc, eq } from "drizzle-orm";
import { news, newsComments, newsLikes } from "@dbc/database/schema";
import type { Database } from "@dbc/database";
import type { NewsCommentInput, NewsCommentModerationInput } from "@dbc/validation";
import type { AdminNewsCommentDto, NewsCommentDto, NewsEngagementDto, NewsCommentStatus } from "@dbc/types";
import { DB } from "../../database/database.module";
import { AuditService } from "../../audit/audit.service";
import { NewsService } from "./news.service";

/** Approved comments shown under an article (newest last). */
const MAX_PUBLIC_COMMENTS = 200;

/**
 * Likes and comments on news articles. Visitors can act only on live articles.
 * Comments are held as PENDING until a moderator approves them in the CMS, and
 * only APPROVED comments are ever returned to the website (without emails).
 */
@Injectable()
export class NewsEngagementService {
  constructor(
    @Inject(DB) private db: Database,
    private news: NewsService,
    private audit: AuditService,
  ) {}

  private async likeCount(newsId: string): Promise<number> {
    const [row] = await this.db.select({ n: count() }).from(newsLikes).where(eq(newsLikes.newsId, newsId));
    return Number(row?.n ?? 0);
  }

  async engagement(slug: string, visitorId?: string): Promise<NewsEngagementDto> {
    const newsId = await this.news.liveIdBySlug(slug);
    const [likes, likedRows, comments] = await Promise.all([
      this.likeCount(newsId),
      visitorId
        ? this.db
            .select({ newsId: newsLikes.newsId })
            .from(newsLikes)
            .where(and(eq(newsLikes.newsId, newsId), eq(newsLikes.visitorId, visitorId)))
            .limit(1)
        : Promise.resolve([]),
      this.db
        .select({ id: newsComments.id, name: newsComments.name, body: newsComments.body, createdAt: newsComments.createdAt })
        .from(newsComments)
        .where(and(eq(newsComments.newsId, newsId), eq(newsComments.status, "APPROVED")))
        .orderBy(asc(newsComments.createdAt))
        .limit(MAX_PUBLIC_COMMENTS),
    ]);
    return {
      likes,
      liked: likedRows.length > 0,
      comments: comments.map(
        (c): NewsCommentDto => ({ id: c.id, name: c.name, body: c.body, createdAt: c.createdAt.toISOString() }),
      ),
    };
  }

  async like(slug: string, visitorId: string) {
    const newsId = await this.news.liveIdBySlug(slug);
    await this.db.insert(newsLikes).values({ newsId, visitorId }).onConflictDoNothing();
    return { likes: await this.likeCount(newsId), liked: true };
  }

  async unlike(slug: string, visitorId: string) {
    const newsId = await this.news.liveIdBySlug(slug);
    await this.db.delete(newsLikes).where(and(eq(newsLikes.newsId, newsId), eq(newsLikes.visitorId, visitorId)));
    return { likes: await this.likeCount(newsId), liked: false };
  }

  /** Stores a comment for moderation. Bot submissions (honeypot filled) are dropped silently. */
  async comment(slug: string, input: NewsCommentInput) {
    const newsId = await this.news.liveIdBySlug(slug);
    if (input.website && input.website.trim() !== "") return { status: "PENDING" as const };
    await this.db.insert(newsComments).values({
      newsId,
      name: input.name,
      email: input.email ? input.email : null,
      body: input.body,
    });
    return { status: "PENDING" as const };
  }

  // ─── Moderation (CMS) ─────────────────────────────────────────────────────

  async adminList(params: { status?: NewsCommentStatus; page: number; pageSize: number }) {
    const { status, page, pageSize } = params;
    const where = status ? eq(newsComments.status, status) : undefined;
    const [rows, [total], [pending]] = await Promise.all([
      this.db
        .select({
          id: newsComments.id,
          name: newsComments.name,
          email: newsComments.email,
          body: newsComments.body,
          status: newsComments.status,
          moderatedAt: newsComments.moderatedAt,
          createdAt: newsComments.createdAt,
          newsId: newsComments.newsId,
          articleTitle: news.title,
          articleSlug: news.slug,
        })
        .from(newsComments)
        .innerJoin(news, eq(newsComments.newsId, news.id))
        .where(where)
        .orderBy(desc(newsComments.createdAt))
        .limit(pageSize)
        .offset((page - 1) * pageSize),
      this.db.select({ n: count() }).from(newsComments).where(where),
      this.db.select({ n: count() }).from(newsComments).where(eq(newsComments.status, "PENDING")),
    ]);
    const n = Number(total?.n ?? 0);
    return {
      items: rows.map(
        (r): AdminNewsCommentDto => ({
          ...r,
          createdAt: r.createdAt.toISOString(),
          moderatedAt: r.moderatedAt ? r.moderatedAt.toISOString() : null,
        }),
      ),
      total: n,
      page,
      pageSize,
      totalPages: Math.ceil(n / pageSize),
      pendingCount: Number(pending?.n ?? 0),
    };
  }

  async moderate(id: string, input: NewsCommentModerationInput, actorId: string) {
    const [row] = await this.db
      .update(newsComments)
      .set({ status: input.status, moderatedAt: new Date() })
      .where(eq(newsComments.id, id))
      .returning({ id: newsComments.id, status: newsComments.status });
    if (!row) throw new NotFoundException("Comment not found");
    await this.audit.log({
      userId: actorId,
      action: `news_comment.${input.status.toLowerCase()}`,
      resource: "news_comment",
      resourceId: id,
      newValue: { status: input.status },
    });
    return row;
  }

  async remove(id: string, actorId: string) {
    const [row] = await this.db.delete(newsComments).where(eq(newsComments.id, id)).returning({ id: newsComments.id });
    if (!row) throw new NotFoundException("Comment not found");
    await this.audit.log({ userId: actorId, action: "news_comment.deleted", resource: "news_comment", resourceId: id });
    return { id, deleted: true };
  }
}
