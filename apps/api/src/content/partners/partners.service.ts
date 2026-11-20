import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import { asc, eq, ilike, or } from "drizzle-orm";
import { partners, media } from "@dbc/database/schema";
import type { Database } from "@dbc/database";
import { DB } from "../../database/database.module";
import type { PartnerInput } from "@dbc/validation";
import { AuditService } from "../../audit/audit.service";

@Injectable()
export class PartnersService {
  constructor(
    @Inject(DB) private db: Database,
    private audit: AuditService,
  ) {}

  private baseQuery() {
    return this.db
      .select({ partner: partners, logoUrl: media.url })
      .from(partners)
      .leftJoin(media, eq(partners.logoId, media.id));
  }

  async list(params: { page: number; pageSize: number; search?: string; activeOnly?: boolean }) {
    const { page, pageSize, search, activeOnly } = params;
    const conditions = [];
    if (activeOnly) conditions.push(eq(partners.isActive, true));
    if (search) conditions.push(ilike(partners.name, `%${search}%`));
    const where = conditions.length ? or(...conditions) : undefined;
    const [rows, countRows] = await Promise.all([
      this.baseQuery()
        .where(where)
        .orderBy(asc(partners.displayOrder), asc(partners.name))
        .limit(pageSize)
        .offset((page - 1) * pageSize),
      this.db.select({ id: partners.id }).from(partners).where(where),
    ]);
    return {
      items: rows.map((r) => ({ ...r.partner, logoUrl: r.logoUrl })),
      total: countRows.length,
      page,
      pageSize,
      totalPages: Math.ceil(countRows.length / pageSize),
    };
  }

  async getById(id: string) {
    const [row] = await this.baseQuery().where(eq(partners.id, id)).limit(1);
    if (!row) throw new NotFoundException("Partner not found");
    return { ...row.partner, logoUrl: row.logoUrl };
  }

  async create(input: PartnerInput, actorId?: string) {
    const [p] = await this.db
      .insert(partners)
      .values({
        name: input.name,
        logoId: input.logoId ?? null,
        website: input.website || null,
        description: input.description ?? null,
        partnershipType: input.partnershipType ?? null,
        isActive: input.isActive,
        displayOrder: input.displayOrder,
      })
      .returning();
    await this.audit.log({
      userId: actorId,
      action: "partner.created",
      resource: "partner",
      resourceId: p.id,
      newValue: { name: p.name },
    });
    return this.getById(p.id);
  }

  async update(id: string, input: Partial<PartnerInput>, actorId?: string) {
    const existing = await this.getById(id);
    await this.db
      .update(partners)
      .set({
        name: input.name ?? existing.name,
        logoId: input.logoId !== undefined ? input.logoId : existing.logoId,
        website: input.website !== undefined ? input.website || null : existing.website,
        description: input.description !== undefined ? input.description : existing.description,
        partnershipType:
          input.partnershipType !== undefined ? input.partnershipType : existing.partnershipType,
        isActive: input.isActive ?? existing.isActive,
        displayOrder: input.displayOrder ?? existing.displayOrder,
        updatedAt: new Date(),
      })
      .where(eq(partners.id, id));
    await this.audit.log({
      userId: actorId,
      action: "partner.updated",
      resource: "partner",
      resourceId: id,
    });
    return this.getById(id);
  }

  async remove(id: string, actorId?: string) {
    const existing = await this.getById(id);
    await this.db.delete(partners).where(eq(partners.id, id));
    await this.audit.log({
      userId: actorId,
      action: "partner.deleted",
      resource: "partner",
      resourceId: id,
      oldValue: { name: existing.name },
    });
    return { success: true };
  }
}
