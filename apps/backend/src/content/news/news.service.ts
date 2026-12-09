import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { and, asc, desc, eq, gt, ilike, inArray, lt, lte, ne, or, isNull } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { news, newsCategories, media, users } from "@dbc/database/schema";
import type { Database } from "@dbc/database";
import { DB } from "../../database/database.module";
import type { NewsInput } from "@dbc/validation";
import { slugify } from "../../common/utils";
import { AuditService } from "../../audit/audit.service";

/** Second join on media for the social sharing image. */
const socialMedia = alias(media, "social_media");

@Injectable()
export class NewsService {
  constructor(
    @Inject(DB) private db: Database,
    private audit: AuditService,
  ) {}

  /**
   * Visible on the website: PUBLISHED (and not dated in the future), or
   * SCHEDULED whose publish time has arrived. Scheduled articles store their
   * go-live time in publishedAt, so they appear on time without a background job.
   */
  private isPublic() {
    const now = new Date();
    return or(
      and(eq(news.status, "PUBLISHED"), or(isNull(news.publishedAt), lte(news.publishedAt, now))),
      and(eq(news.status, "SCHEDULED"), lte(news.publishedAt, now)),
    )!;
  }

  private static isLive(a: { status: string; publishedAt: Date | null }) {
    const now = new Date();
    if (a.status === "PUBLISHED") return !a.publishedAt || a.publishedAt <= now;
    if (a.status === "SCHEDULED") return !!a.publishedAt && a.publishedAt <= now;
    return false;
  }

  /** The go-live time to store for a given status. */
  private static goLive(
    status: string,
    publishedAt: string | Date | null | undefined,
    scheduledAt: Date | null,
    existing: Date | null,
  ): Date | null {
    if (status === "SCHEDULED") {
      const when = scheduledAt ?? (publishedAt ? new Date(publishedAt) : null);
      if (!when) throw new BadRequestException("Choose a 'Scheduled at' date and time for a scheduled article");
      return when;
    }
    if (status === "PUBLISHED") return publishedAt ? new Date(publishedAt) : (existing ?? new Date());
    return existing;
  }

  /** Columns shared by every read: the story plus its author, category and images. */
  private readSelect() {
    return {
      article: news,
      authorName: users.name,
      imageUrl: media.url,
      imageAlt: media.altText,
      imageCaption: media.caption,
      imageWidth: media.width,
      imageHeight: media.height,
      socialImageUrl: socialMedia.url,
      categoryName: newsCategories.name,
      categorySlug: newsCategories.slug,
    };
  }

  private shape(r: {
    article: typeof news.$inferSelect;
    authorName: string | null;
    imageUrl: string | null;
    imageAlt: string | null;
    imageCaption: string | null;
    imageWidth: number | null;
    imageHeight: number | null;
    socialImageUrl: string | null;
    categoryName: string | null;
    categorySlug: string | null;
  }) {
    return {
      ...r.article,
      authorName: r.authorName,
      featuredImageUrl: r.imageUrl,
      featuredImageAlt: r.imageAlt,
      featuredImageCaption: r.imageCaption,
      featuredImageWidth: r.imageWidth,
      featuredImageHeight: r.imageHeight,
      socialImageUrl: r.socialImageUrl,
      categoryName: r.categoryName,
      categorySlug: r.categorySlug,
    };
  }

  /** Gallery photos for an article, in the editor's order; deleted media are skipped. */
  private async gallery(ids: string[] | null | undefined) {
    if (!ids?.length) return [];
    const rows = await this.db
      .select({ id: media.id, url: media.url, alt: media.altText, caption: media.caption, width: media.width, height: media.height })
      .from(media)
      .where(inArray(media.id, ids));
    const byId = new Map(rows.map((m) => [m.id, m]));
    return ids.flatMap((id) => (byId.has(id) ? [byId.get(id)!] : []));
  }

  async list(params: {
    page: number;
    pageSize: number;
    status?: string;
    search?: string;
    categoryId?: string;
    categorySlug?: string;
    isFeatured?: boolean;
    publicOnly?: boolean;
    sort?: "newest" | "oldest";
  }) {
    const { page, pageSize, status, search, categoryId, categorySlug, isFeatured, publicOnly, sort } = params;
    const conditions = [];
    if (publicOnly) {
      conditions.push(this.isPublic());
    } else if (status) {
      conditions.push(eq(news.status, status as never));
    }
    if (categoryId) conditions.push(eq(news.categoryId, categoryId));
    if (categorySlug) conditions.push(eq(newsCategories.slug, categorySlug));
    if (isFeatured !== undefined) conditions.push(eq(news.isFeatured, isFeatured));
    if (search) {
      conditions.push(
        or(ilike(news.title, `%${search}%`), ilike(news.summary, `%${search}%`)),
      );
    }
    const where = conditions.length ? and(...conditions) : undefined;
    const order =
      sort === "oldest"
        ? [asc(news.publishedAt), asc(news.createdAt)]
        : [desc(news.publishedAt), desc(news.createdAt)];

    const [rows, countRows] = await Promise.all([
      this.db
        .select(this.readSelect())
        .from(news)
        .leftJoin(users, eq(news.authorId, users.id))
        .leftJoin(media, eq(news.featuredImageId, media.id))
        .leftJoin(socialMedia, eq(news.socialImageId, socialMedia.id))
        .leftJoin(newsCategories, eq(news.categoryId, newsCategories.id))
        .where(where)
        .orderBy(...order)
        .limit(pageSize)
        .offset((page - 1) * pageSize),
      this.db
        .select({ id: news.id })
        .from(news)
        .leftJoin(newsCategories, eq(news.categoryId, newsCategories.id))
        .where(where),
    ]);

    const items = rows.map((r) => this.shape(r));
    return {
      items,
      total: countRows.length,
      page,
      pageSize,
      totalPages: Math.ceil(countRows.length / pageSize),
    };
  }

  /** Id of a live (publicly visible) article, or 404. Used for likes and comments. */
  async liveIdBySlug(slug: string): Promise<string> {
    const [row] = await this.db
      .select({ id: news.id })
      .from(news)
      .where(and(eq(news.slug, slug), this.isPublic()))
      .limit(1);
    if (!row) throw new NotFoundException("News article not found");
    return row.id;
  }

  async getBySlug(slug: string, publicOnly = false) {
    const [row] = await this.db
      .select(this.readSelect())
      .from(news)
      .leftJoin(users, eq(news.authorId, users.id))
      .leftJoin(media, eq(news.featuredImageId, media.id))
      .leftJoin(socialMedia, eq(news.socialImageId, socialMedia.id))
      .leftJoin(newsCategories, eq(news.categoryId, newsCategories.id))
      .where(eq(news.slug, slug))
      .limit(1);
    if (
      !row ||
      (publicOnly && !NewsService.isLive(row.article))
    ) {
      throw new NotFoundException("News article not found");
    }
    const result = { ...this.shape(row), gallery: await this.gallery(row.article.galleryImageIds) };
    if (!publicOnly) return result;
    return { ...result, ...(await this.adjacent(row.article.id, row.article.publishedAt)) };
  }

  /** The published news articles immediately newer and older than this one, for article navigation. */
  private async adjacent(id: string, publishedAt: Date | null) {
    if (!publishedAt) return { newer: null, older: null };
    const pick = { title: news.title, slug: news.slug };
    const base = and(this.isPublic(), ne(news.id, id));
    const [[newer], [older]] = await Promise.all([
      this.db.select(pick).from(news)
        .where(and(base, gt(news.publishedAt, publishedAt)))
        .orderBy(asc(news.publishedAt)).limit(1),
      this.db.select(pick).from(news)
        .where(and(base, lt(news.publishedAt, publishedAt)))
        .orderBy(desc(news.publishedAt)).limit(1),
    ]);
    return { newer: newer ?? null, older: older ?? null };
  }

  async getById(id: string) {
    const [row] = await this.db
      .select(this.readSelect())
      .from(news)
      .leftJoin(users, eq(news.authorId, users.id))
      .leftJoin(media, eq(news.featuredImageId, media.id))
      .leftJoin(socialMedia, eq(news.socialImageId, socialMedia.id))
      .leftJoin(newsCategories, eq(news.categoryId, newsCategories.id))
      .where(eq(news.id, id))
      .limit(1);
    if (!row) throw new NotFoundException("News article not found");
    return { ...this.shape(row), gallery: await this.gallery(row.article.galleryImageIds) };
  }

  async create(input: NewsInput, actorId?: string) {
    const slug = input.slug || slugify(input.title);
    await this.ensureSlugFree(slug);
    const scheduledAt = input.scheduledAt ? new Date(input.scheduledAt) : null;
    const [article] = await this.db
      .insert(news)
      .values({
        title: input.title,
        slug,
        summary: input.summary ?? null,
        body: input.body,
        featuredImageId: input.featuredImageId ?? null,
        authorId: input.authorId ?? actorId ?? null,
        categoryId: input.categoryId ?? null,
        tags: input.tags ?? [],
        galleryImageIds: input.galleryImageIds ?? [],
        status: input.status,
        isFeatured: input.isFeatured,
        publishedAt: NewsService.goLive(input.status, input.publishedAt, scheduledAt, null),
        scheduledAt,
        seoTitle: input.seoTitle ?? null,
        seoDescription: input.seoDescription ?? null,
        socialImageId: input.socialImageId ?? null,
      })
      .returning();
    await this.audit.log({
      userId: actorId,
      action: "news.created",
      resource: "news",
      resourceId: article.id,
      newValue: { title: article.title, slug: article.slug },
    });
    return this.getById(article.id);
  }

  async update(id: string, input: Partial<NewsInput>, actorId?: string) {
    const existing = await this.getById(id);
    const slug = input.slug ?? existing.slug;
    if (slug !== existing.slug) await this.ensureSlugFree(slug, id);

    const status = input.status ?? existing.status;
    const scheduledAt =
      input.scheduledAt !== undefined
        ? input.scheduledAt
          ? new Date(input.scheduledAt)
          : null
        : existing.scheduledAt
          ? new Date(existing.scheduledAt)
          : null;
    const existingPublishedAt = existing.publishedAt ? new Date(existing.publishedAt) : null;
    const publishedAt = NewsService.goLive(status, input.publishedAt, scheduledAt, existingPublishedAt);

    const [updated] = await this.db
      .update(news)
      .set({
        title: input.title ?? existing.title,
        slug,
        summary: input.summary !== undefined ? input.summary : existing.summary,
        body: input.body ?? existing.body,
        featuredImageId:
          input.featuredImageId !== undefined ? input.featuredImageId : existing.featuredImageId,
        authorId: input.authorId !== undefined ? input.authorId : existing.authorId,
        categoryId: input.categoryId !== undefined ? input.categoryId : existing.categoryId,
        tags: input.tags ?? existing.tags,
        galleryImageIds: input.galleryImageIds ?? existing.galleryImageIds,
        status,
        isFeatured: input.isFeatured ?? existing.isFeatured,
        publishedAt,
        scheduledAt,
        seoTitle: input.seoTitle !== undefined ? input.seoTitle : existing.seoTitle,
        seoDescription:
          input.seoDescription !== undefined ? input.seoDescription : existing.seoDescription,
        socialImageId:
          input.socialImageId !== undefined ? input.socialImageId : existing.socialImageId,
        updatedAt: new Date(),
      })
      .where(eq(news.id, id))
      .returning();

    await this.audit.log({
      userId: actorId,
      action: "news.updated",
      resource: "news",
      resourceId: id,
      oldValue: { title: existing.title, status: existing.status },
      newValue: { title: updated.title, status: updated.status },
    });
    return this.getById(id);
  }

  async remove(id: string, actorId?: string) {
    const existing = await this.getById(id);
    await this.db.delete(news).where(eq(news.id, id));
    await this.audit.log({
      userId: actorId,
      action: "news.deleted",
      resource: "news",
      resourceId: id,
      oldValue: { title: existing.title },
    });
    return { success: true };
  }

  async listCategories() {
    return this.db.select().from(newsCategories).orderBy(newsCategories.name);
  }

  async createCategory(input: { name: string; slug?: string }) {
    const slug = input.slug || slugify(input.name);
    const [cat] = await this.db
      .insert(newsCategories)
      .values({ name: input.name, slug })
      .returning();
    return cat;
  }

  private async ensureSlugFree(slug: string, excludeId?: string) {
    const [existing] = await this.db
      .select({ id: news.id })
      .from(news)
      .where(eq(news.slug, slug))
      .limit(1);
    if (existing && existing.id !== excludeId) {
      throw new ConflictException(`Slug "${slug}" is already in use`);
    }
  }
}
