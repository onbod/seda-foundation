import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { and, asc, eq } from "drizzle-orm";
import { communities, communityPrograms, programs, media } from "@dbc/database/schema";
import type { Database } from "@dbc/database";
import { DB } from "../../database/database.module";
import type { CommunityInput } from "@dbc/validation";
import { AuditService } from "../../audit/audit.service";

@Injectable()
export class CommunitiesService {
  constructor(
    @Inject(DB) private db: Database,
    private audit: AuditService,
  ) {}

  private baseQuery() {
    return this.db
      .select({ community: communities, imageUrl: media.url })
      .from(communities)
      .leftJoin(media, eq(communities.imageId, media.id));
  }

  private async withPrograms<T extends { id: string }>(rows: T[]) {
    const links = await this.db.select().from(communityPrograms);
    const progs = await this.db.select().from(programs);
    const progById = new Map(progs.map((p) => [p.id, p]));
    return rows.map((row) => ({
      ...row,
      programIds: links.filter((l) => l.communityId === row.id).map((l) => l.programId),
      programs: links
        .filter((l) => l.communityId === row.id)
        .map((l) => progById.get(l.programId))
        .filter(Boolean),
    }));
  }

  async list(params: { page: number; pageSize: number; activeOnly?: boolean; district?: string }) {
    const { page, pageSize, activeOnly, district } = params;
    const conditions = [];
    if (activeOnly) conditions.push(eq(communities.isActive, true));
    if (district) conditions.push(eq(communities.district, district));
    const where = conditions.length ? and(...conditions) : undefined;

    const rows = await this.baseQuery()
      .where(where)
      .orderBy(asc(communities.displayOrder), asc(communities.name))
      .limit(pageSize)
      .offset((page - 1) * pageSize);

    const shaped = await this.withPrograms(
      rows.map((r) => ({ ...r.community, imageUrl: r.imageUrl })),
    );
    return { items: shaped, page, pageSize };
  }

  async getById(id: string) {
    const [row] = await this.baseQuery().where(eq(communities.id, id)).limit(1);
    if (!row) throw new NotFoundException("Community not found");
    const [shaped] = await this.withPrograms([{ ...row.community, imageUrl: row.imageUrl }]);
    return shaped;
  }

  async create(input: CommunityInput, actorId?: string) {
    const [c] = await this.db
      .insert(communities)
      .values({
        name: input.name,
        district: input.district,
        description: input.description ?? null,
        imageId: input.imageId ?? null,
        latitude: input.latitude != null ? String(input.latitude) : null,
        longitude: input.longitude != null ? String(input.longitude) : null,
        isActive: input.isActive,
        displayOrder: input.displayOrder,
      })
      .returning();
    await this.setPrograms(c.id, input.programIds ?? []);
    await this.audit.log({
      userId: actorId,
      action: "community.created",
      resource: "community",
      resourceId: c.id,
      newValue: { name: c.name },
    });
    return this.getById(c.id);
  }

  async update(id: string, input: Partial<CommunityInput>, actorId?: string) {
    const existing = await this.getById(id);
    await this.db
      .update(communities)
      .set({
        name: input.name ?? existing.name,
        district: input.district ?? existing.district,
        description: input.description !== undefined ? input.description : existing.description,
        imageId: input.imageId !== undefined ? input.imageId : existing.imageId,
        latitude:
          input.latitude !== undefined
            ? input.latitude != null
              ? String(input.latitude)
              : null
            : existing.latitude,
        longitude:
          input.longitude !== undefined
            ? input.longitude != null
              ? String(input.longitude)
              : null
            : existing.longitude,
        isActive: input.isActive ?? existing.isActive,
        displayOrder: input.displayOrder ?? existing.displayOrder,
        updatedAt: new Date(),
      })
      .where(eq(communities.id, id));
    if (input.programIds) await this.setPrograms(id, input.programIds);
    await this.audit.log({
      userId: actorId,
      action: "community.updated",
      resource: "community",
      resourceId: id,
    });
    return this.getById(id);
  }

  async remove(id: string, actorId?: string) {
    const existing = await this.getById(id);
    await this.db.delete(communities).where(eq(communities.id, id));
    await this.audit.log({
      userId: actorId,
      action: "community.deleted",
      resource: "community",
      resourceId: id,
      oldValue: { name: existing.name },
    });
    return { success: true };
  }

  private async setPrograms(communityId: string, programIds: string[]) {
    await this.db
      .delete(communityPrograms)
      .where(eq(communityPrograms.communityId, communityId));
    if (programIds.length) {
      await this.db
        .insert(communityPrograms)
        .values(programIds.map((programId) => ({ communityId, programId })))
        .onConflictDoNothing();
    }
  }
}
