import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { and, desc, eq, ilike, or, lte, isNull } from "drizzle-orm";
import { news, newsCategories, media, users } from "@dbc/database/schema";
import type { Database } from "@dbc/database";
import { DB } from "../../database/database.module";
import type { NewsInput } from "@dbc/validation";
import { slugify } from "../../common/utils";
import { AuditService } from "../../audit/audit.service";

@Injectable()
export class NewsService {
  constructor(
    @Inject(DB) private db: Database,
    private audit: AuditService,
  ) {}

  async list(params: {
    page: number;
    pageSize: number;
    status?: string;
    search?: string;
    categoryId?: string;
    isFeatured?: boolean;
    publicOnly?: boolean;
  }) {
    const { page, pageSize, status, search, categoryId, isFeatured, publicOnly } = params;
    const conditions = [];
    if (publicOnly) {
      conditions.push(
        and(
          eq(news.status, "PUBLISHED"),
          or(isNull(news.publishedAt), lte(news.publishedAt, new Date())),
        )!,
      );
    } else if (status) {
      conditions.push(eq(news.status, status as never));
    }
    if (categoryId) conditions.push(eq(news.categoryId, categoryId));
    if (isFeatured !== undefined) conditions.push(eq(news.isFeatured, isFeatured));
    if (search) {
      conditions.push(or(ilike(news.title, `%${search}%`), ilike(news.summary, `%${search}%`)));
    }
    const where = conditions.length ? and(...conditions) : undefined;

    const [rows, countRows] = await Promise.all([
      this.db
        .select({ article: news, authorName: users.name, imageUrl: media.url })
        .from(news)
        .leftJoin(users, eq(news.authorId, users.id))
        .leftJoin(media, eq(news.featuredImageId, media.id))
        .where(where)
        .orderBy(desc(news.publishedAt), desc(news.createdAt))
        .limit(pageSize)
        .offset((page - 1) * pageSize),
      this.db.select({ id: news.id }).from(news).where(where),
    ]);

    const items = rows.map((r) => ({
      ...r.article,
      authorName: r.authorName,
      featuredImageUrl: r.imageUrl,
    }));
    return {
      items,
      total: countRows.length,
      page,
      pageSize,
      totalPages: Math.ceil(countRows.length / pageSize),
    };
  }

  async getBySlug(slug: string, publicOnly = false) {
    const [row] = await this.db
      .select({ article: news, authorName: users.name, imageUrl: media.url })
      .from(news)
      .leftJoin(users, eq(news.authorId, users.id))
      .leftJoin(media, eq(news.featuredImageId, media.id))
      .where(eq(news.slug, slug))
      .limit(1);
    if (
      !row ||
      (publicOnly &&
        (row.article.status !== "PUBLISHED" ||
          (row.article.publishedAt && row.article.publishedAt > new Date())))
    ) {
      throw new NotFoundException("News article not found");
    }
    return { ...row.article, authorName: row.authorName, featuredImageUrl: row.imageUrl };
  }

  async getById(id: string) {
    const [row] = await this.db
      .select({ article: news, authorName: users.name, imageUrl: media.url })
      .from(news)
      .leftJoin(users, eq(news.authorId, users.id))
      .leftJoin(media, eq(news.featuredImageId, media.id))
      .where(eq(news.id, id))
      .limit(1);
    if (!row) throw new NotFoundException("News article not found");
    return { ...row.article, authorName: row.authorName, featuredImageUrl: row.imageUrl };
  }

  async create(input: NewsInput, actorId?: string) {
    const slug = input.slug || slugify(input.title);
    await this.ensureSlugFree(slug);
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
        status: input.status,
        isFeatured: input.isFeatured,
        publishedAt:
          input.status === "PUBLISHED"
            ? (input.publishedAt ? new Date(input.publishedAt) : new Date())
            : null,
        scheduledAt: input.scheduledAt ? new Date(input.scheduledAt) : null,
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
    const publishedAt =
      status === "PUBLISHED" && !existing.publishedAt
        ? new Date()
        : input.publishedAt !== undefined
          ? input.publishedAt
            ? new Date(input.publishedAt)
            : null
          : existing.publishedAt;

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
        status,
        isFeatured: input.isFeatured ?? existing.isFeatured,
        publishedAt: status === "PUBLISHED" ? publishedAt : existing.publishedAt,
        scheduledAt:
          input.scheduledAt !== undefined
            ? input.scheduledAt
              ? new Date(input.scheduledAt)
              : null
            : existing.scheduledAt,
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
