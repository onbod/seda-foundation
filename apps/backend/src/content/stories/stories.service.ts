import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { and, asc, desc, eq, gt, ilike, lt, ne, or, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import {
  stories,
  storyCategories,
  storyTags,
  storyTagAssignments,
  media,
  users,
} from "@dbc/database/schema";
import type { Database } from "@dbc/database";
import { DB } from "../../database/database.module";
import type { StoryInput } from "@dbc/validation";
import { slugify } from "../../common/utils";
import { AuditService } from "../../audit/audit.service";

/** Second join on media for the social sharing image. */
const socialMedia = alias(media, "social_media");

@Injectable()
export class StoriesService {
  constructor(
    @Inject(DB) private db: Database,
    private audit: AuditService,
  ) {}

  private withMedia<T extends { featuredImageId: string | null; socialImageId: string | null }>(row: T) {
    return row;
  }

  /** Columns shared by every read: the story plus its author, category and images. */
  private readSelect() {
    return {
      story: stories,
      authorName: users.name,
      imageUrl: media.url,
      imageAlt: media.altText,
      imageCaption: media.caption,
      imageWidth: media.width,
      imageHeight: media.height,
      socialImageUrl: socialMedia.url,
      categoryName: storyCategories.name,
      categorySlug: storyCategories.slug,
    };
  }

  private shape(r: {
    story: typeof stories.$inferSelect;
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
      ...r.story,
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
      conditions.push(eq(stories.status, "PUBLISHED"));
    } else if (status) {
      conditions.push(eq(stories.status, status as never));
    }
    if (categoryId) conditions.push(eq(stories.categoryId, categoryId));
    if (categorySlug) conditions.push(eq(storyCategories.slug, categorySlug));
    if (isFeatured !== undefined) conditions.push(eq(stories.isFeatured, isFeatured));
    if (search) {
      conditions.push(
        or(ilike(stories.title, `%${search}%`), ilike(stories.summary, `%${search}%`)),
      );
    }
    const where = conditions.length ? and(...conditions) : undefined;
    const order =
      sort === "oldest"
        ? [asc(stories.publishedAt), asc(stories.createdAt)]
        : [desc(stories.publishedAt), desc(stories.createdAt)];

    const [rows, countRows] = await Promise.all([
      this.db
        .select(this.readSelect())
        .from(stories)
        .leftJoin(users, eq(stories.authorId, users.id))
        .leftJoin(media, eq(stories.featuredImageId, media.id))
        .leftJoin(socialMedia, eq(stories.socialImageId, socialMedia.id))
        .leftJoin(storyCategories, eq(stories.categoryId, storyCategories.id))
        .where(where)
        .orderBy(...order)
        .limit(pageSize)
        .offset((page - 1) * pageSize),
      this.db
        .select({ id: stories.id })
        .from(stories)
        .leftJoin(storyCategories, eq(stories.categoryId, storyCategories.id))
        .where(where),
    ]);

    const items = await Promise.all(
      rows.map(async (r) => ({ ...this.shape(r), tags: await this.tagsFor(r.story.id) })),
    );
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
      .select(this.readSelect())
      .from(stories)
      .leftJoin(users, eq(stories.authorId, users.id))
      .leftJoin(media, eq(stories.featuredImageId, media.id))
      .leftJoin(socialMedia, eq(stories.socialImageId, socialMedia.id))
      .leftJoin(storyCategories, eq(stories.categoryId, storyCategories.id))
      .where(eq(stories.slug, slug))
      .limit(1);
    if (!row || (publicOnly && row.story.status !== "PUBLISHED")) {
      throw new NotFoundException("Story not found");
    }
    const result = { ...this.shape(row), tags: await this.tagsFor(row.story.id) };
    if (!publicOnly) return result;
    return { ...result, ...(await this.adjacent(row.story.id, row.story.publishedAt)) };
  }

  /** The published stories immediately newer and older than this one, for article navigation. */
  private async adjacent(id: string, publishedAt: Date | null) {
    if (!publishedAt) return { newer: null, older: null };
    const pick = { title: stories.title, slug: stories.slug };
    const base = and(eq(stories.status, "PUBLISHED"), ne(stories.id, id));
    const [[newer], [older]] = await Promise.all([
      this.db.select(pick).from(stories)
        .where(and(base, gt(stories.publishedAt, publishedAt)))
        .orderBy(asc(stories.publishedAt)).limit(1),
      this.db.select(pick).from(stories)
        .where(and(base, lt(stories.publishedAt, publishedAt)))
        .orderBy(desc(stories.publishedAt)).limit(1),
    ]);
    return { newer: newer ?? null, older: older ?? null };
  }

  async getById(id: string) {
    const [row] = await this.db
      .select(this.readSelect())
      .from(stories)
      .leftJoin(users, eq(stories.authorId, users.id))
      .leftJoin(media, eq(stories.featuredImageId, media.id))
      .leftJoin(socialMedia, eq(stories.socialImageId, socialMedia.id))
      .leftJoin(storyCategories, eq(stories.categoryId, storyCategories.id))
      .where(eq(stories.id, id))
      .limit(1);
    if (!row) throw new NotFoundException("Story not found");
    return { ...this.shape(row), tags: await this.tagsFor(row.story.id) };
  }

  async create(input: StoryInput, actorId?: string) {
    const slug = input.slug || slugify(input.title);
    await this.ensureSlugFree(slug);
    const [story] = await this.db
      .insert(stories)
      .values({
        title: input.title,
        slug,
        summary: input.summary ?? null,
        body: input.body,
        featuredImageId: input.featuredImageId ?? null,
        authorId: input.authorId ?? actorId ?? null,
        categoryId: input.categoryId ?? null,
        status: input.status,
        isFeatured: input.isFeatured,
        publishedAt:
          input.status === "PUBLISHED"
            ? (input.publishedAt ? new Date(input.publishedAt) : new Date())
            : null,
        seoTitle: input.seoTitle ?? null,
        seoDescription: input.seoDescription ?? null,
        socialImageId: input.socialImageId ?? null,
      })
      .returning();
    await this.setTags(story.id, input.tags ?? []);
    await this.audit.log({
      userId: actorId,
      action: "story.created",
      resource: "story",
      resourceId: story.id,
      newValue: { title: story.title, slug: story.slug },
    });
    return this.getById(story.id);
  }

  async update(id: string, input: Partial<StoryInput>, actorId?: string) {
    const existing = await this.getById(id);
    const slug = input.slug ?? existing.slug;
    if (slug !== existing.slug) await this.ensureSlugFree(slug, id);

    const status = input.status ?? existing.status;
    // An explicit date from the editor wins; otherwise keep the original date,
    // or stamp "now" the first time the story is published.
    const publishedAt = input.publishedAt
      ? new Date(input.publishedAt)
      : existing.publishedAt
        ? new Date(existing.publishedAt)
        : status === "PUBLISHED"
          ? new Date()
          : null;

    const [updated] = await this.db
      .update(stories)
      .set({
        title: input.title ?? existing.title,
        slug,
        summary: input.summary !== undefined ? input.summary : existing.summary,
        body: input.body ?? existing.body,
        featuredImageId:
          input.featuredImageId !== undefined
            ? input.featuredImageId
            : existing.featuredImageId,
        authorId: input.authorId !== undefined ? input.authorId : existing.authorId,
        categoryId: input.categoryId !== undefined ? input.categoryId : existing.categoryId,
        status,
        isFeatured: input.isFeatured ?? existing.isFeatured,
        publishedAt: status === "PUBLISHED" ? publishedAt : null,
        seoTitle: input.seoTitle !== undefined ? input.seoTitle : existing.seoTitle,
        seoDescription:
          input.seoDescription !== undefined ? input.seoDescription : existing.seoDescription,
        socialImageId:
          input.socialImageId !== undefined ? input.socialImageId : existing.socialImageId,
        updatedAt: new Date(),
      })
      .where(eq(stories.id, id))
      .returning();

    if (input.tags) await this.setTags(id, input.tags);
    await this.audit.log({
      userId: actorId,
      action: "story.updated",
      resource: "story",
      resourceId: id,
      oldValue: { title: existing.title, status: existing.status },
      newValue: { title: updated.title, status: updated.status },
    });
    return this.getById(id);
  }

  async remove(id: string, actorId?: string) {
    const existing = await this.getById(id);
    await this.db.delete(stories).where(eq(stories.id, id));
    await this.audit.log({
      userId: actorId,
      action: "story.deleted",
      resource: "story",
      resourceId: id,
      oldValue: { title: existing.title, slug: existing.slug },
    });
    return { success: true };
  }

  async duplicate(id: string, actorId?: string) {
    const src = await this.getById(id);
    const base = `${src.slug}-copy`;
    let slug = base;
    let i = 2;
    while (true) {
      const [dup] = await this.db
        .select({ id: stories.id })
        .from(stories)
        .where(eq(stories.slug, slug))
        .limit(1);
      if (!dup) break;
      slug = `${base}-${i++}`;
    }
    const [copy] = await this.db
      .insert(stories)
      .values({
        title: `${src.title} (copy)`,
        slug,
        summary: src.summary,
        body: src.body,
        featuredImageId: src.featuredImageId,
        authorId: src.authorId,
        categoryId: src.categoryId,
        status: "DRAFT",
        isFeatured: false,
        seoTitle: src.seoTitle,
        seoDescription: src.seoDescription,
        socialImageId: src.socialImageId,
      })
      .returning();
    await this.setTags(copy.id, src.tags.map((t) => t.name));
    await this.audit.log({
      userId: actorId,
      action: "story.duplicated",
      resource: "story",
      resourceId: copy.id,
    });
    return this.getById(copy.id);
  }

  // ─── Categories & tags ────────────────────────────────────────────────────

  async listCategories() {
    return this.db.select().from(storyCategories).orderBy(storyCategories.name);
  }

  async createCategory(input: { name: string; slug?: string; description?: string | null }) {
    const slug = input.slug || slugify(input.name);
    const [cat] = await this.db
      .insert(storyCategories)
      .values({ name: input.name, slug, description: input.description ?? null })
      .returning();
    return cat;
  }

  async listTags() {
    return this.db.select().from(storyTags).orderBy(storyTags.name);
  }

  private async tagsFor(storyId: string) {
    const rows = await this.db
      .select({ name: storyTags.name, slug: storyTags.slug })
      .from(storyTagAssignments)
      .innerJoin(storyTags, eq(storyTagAssignments.tagId, storyTags.id))
      .where(eq(storyTagAssignments.storyId, storyId));
    return rows;
  }

  private async setTags(storyId: string, tagNames: string[]) {
    await this.db
      .delete(storyTagAssignments)
      .where(eq(storyTagAssignments.storyId, storyId));
    for (const name of tagNames) {
      const slug = slugify(name);
      let [tag] = await this.db
        .select()
        .from(storyTags)
        .where(eq(storyTags.slug, slug))
        .limit(1);
      if (!tag) {
        [tag] = await this.db
          .insert(storyTags)
          .values({ name, slug })
          .returning();
      }
      if (!tag) throw new Error(`Could not create story tag "${name}"`);
      await this.db
        .insert(storyTagAssignments)
        .values({ storyId, tagId: tag.id })
        .onConflictDoNothing();
    }
  }

  private async ensureSlugFree(slug: string, excludeId?: string) {
    const [existing] = await this.db
      .select({ id: stories.id })
      .from(stories)
      .where(eq(stories.slug, slug))
      .limit(1);
    if (existing && existing.id !== excludeId) {
      throw new ConflictException(`Slug "${slug}" is already in use`);
    }
  }
}
