import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { asc, eq, ilike, or } from "drizzle-orm";
import { programs, media } from "@dbc/database/schema";
import type { Database } from "@dbc/database";
import { DB } from "../../database/database.module";
import type { ProgramInput } from "@dbc/validation";
import { slugify } from "../../common/utils";
import { AuditService } from "../../audit/audit.service";

@Injectable()
export class ProgramsService {
  constructor(
    @Inject(DB) private db: Database,
    private audit: AuditService,
  ) {}

  private baseQuery() {
    return this.db
      .select({ program: programs, imageUrl: media.url })
      .from(programs)
      .leftJoin(media, eq(programs.imageId, media.id));
  }

  private shape(row: { program: typeof programs.$inferSelect; imageUrl: string | null }) {
    return { ...row.program, imageUrl: row.imageUrl };
  }

  async list(params: { page: number; pageSize: number; search?: string; activeOnly?: boolean }) {
    const { page, pageSize, search, activeOnly } = params;
    const conditions = [];
    if (activeOnly) conditions.push(eq(programs.isActive, true));
    if (search) conditions.push(ilike(programs.title, `%${search}%`));
    const where = conditions.length ? or(...conditions) : undefined;
    const [rows, countRows] = await Promise.all([
      this.baseQuery()
        .where(where)
        .orderBy(asc(programs.displayOrder), asc(programs.title))
        .limit(pageSize)
        .offset((page - 1) * pageSize),
      this.db.select({ id: programs.id }).from(programs).where(where),
    ]);
    return {
      items: rows.map((r) => this.shape(r)),
      total: countRows.length,
      page,
      pageSize,
      totalPages: Math.ceil(countRows.length / pageSize),
    };
  }

  async getBySlug(slug: string) {
    const [row] = await this.baseQuery().where(eq(programs.slug, slug)).limit(1);
    if (!row || !row.program.isActive) throw new NotFoundException("Program not found");
    return this.shape(row);
  }

  async getById(id: string) {
    const [row] = await this.baseQuery().where(eq(programs.id, id)).limit(1);
    if (!row) throw new NotFoundException("Program not found");
    return this.shape(row);
  }

  async create(input: ProgramInput, actorId?: string) {
    const slug = input.slug || slugify(input.title);
    await this.ensureSlugFree(slug);
    const [p] = await this.db
      .insert(programs)
      .values({
        title: input.title,
        slug,
        shortDescription: input.shortDescription ?? null,
        description: input.description ?? null,
        imageId: input.imageId ?? null,
        category: input.category ?? null,
        isActive: input.isActive,
        displayOrder: input.displayOrder,
        seoTitle: input.seoTitle ?? null,
        seoDescription: input.seoDescription ?? null,
      })
      .returning();
    await this.audit.log({
      userId: actorId,
      action: "program.created",
      resource: "program",
      resourceId: p.id,
      newValue: { title: p.title },
    });
    return this.getById(p.id);
  }

  async update(id: string, input: Partial<ProgramInput>, actorId?: string) {
    const existing = await this.getById(id);
    const slug = input.slug ?? existing.slug;
    if (slug !== existing.slug) await this.ensureSlugFree(slug, id);
    await this.db
      .update(programs)
      .set({
        title: input.title ?? existing.title,
        slug,
        shortDescription:
          input.shortDescription !== undefined ? input.shortDescription : existing.shortDescription,
        description: input.description !== undefined ? input.description : existing.description,
        imageId: input.imageId !== undefined ? input.imageId : existing.imageId,
        category: input.category !== undefined ? input.category : existing.category,
        isActive: input.isActive ?? existing.isActive,
        displayOrder: input.displayOrder ?? existing.displayOrder,
        seoTitle: input.seoTitle !== undefined ? input.seoTitle : existing.seoTitle,
        seoDescription:
          input.seoDescription !== undefined ? input.seoDescription : existing.seoDescription,
        updatedAt: new Date(),
      })
      .where(eq(programs.id, id));
    await this.audit.log({
      userId: actorId,
      action: "program.updated",
      resource: "program",
      resourceId: id,
    });
    return this.getById(id);
  }

  async remove(id: string, actorId?: string) {
    const existing = await this.getById(id);
    await this.db.delete(programs).where(eq(programs.id, id));
    await this.audit.log({
      userId: actorId,
      action: "program.deleted",
      resource: "program",
      resourceId: id,
      oldValue: { title: existing.title },
    });
    return { success: true };
  }

  private async ensureSlugFree(slug: string, excludeId?: string) {
    const [existing] = await this.db
      .select({ id: programs.id })
      .from(programs)
      .where(eq(programs.slug, slug))
      .limit(1);
    if (existing && existing.id !== excludeId) {
      throw new ConflictException(`Slug "${slug}" is already in use`);
    }
  }
}
