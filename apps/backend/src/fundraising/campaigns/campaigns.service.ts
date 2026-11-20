import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { and, desc, eq, ilike, inArray, sql } from "drizzle-orm";
import {
  campaigns,
  campaignUpdates,
  donations,
  media,
} from "@dbc/database/schema";
import type { Database } from "@dbc/database";
import { DB } from "../../database/database.module";
import type { CampaignInput, CampaignUpdateInput } from "@dbc/validation";
import { slugify } from "../../common/utils";
import { AuditService } from "../../audit/audit.service";

// Donation statuses counted toward campaign totals.
const COUNTED = ["SUCCESSFUL"] as const;

@Injectable()
export class CampaignsService {
  constructor(
    @Inject(DB) private db: Database,
    private audit: AuditService,
  ) {}

  private baseQuery() {
    return this.db
      .select({ campaign: campaigns, imageUrl: media.url })
      .from(campaigns)
      .leftJoin(media, eq(campaigns.featuredImageId, media.id));
  }

  /** Raised amount + supporter count from verified successful donations only. */
  private async stats(campaignId: string) {
    const [row] = await this.db
      .select({
        raised: sql<string>`coalesce(sum(${donations.amount}::numeric), 0)::text`,
        supporters: sql<number>`count(distinct ${donations.donorEmail})::int`,
      })
      .from(donations)
      .where(
        and(
          eq(donations.campaignId, campaignId),
          inArray(donations.status, [...COUNTED]),
        ),
      );
    return {
      raisedAmount: row?.raised ?? "0",
      supporterCount: row?.supporters ?? 0,
    };
  }

  private shape(row: { campaign: typeof campaigns.$inferSelect; imageUrl: string | null }) {
    return { ...row.campaign, featuredImageUrl: row.imageUrl };
  }

  async list(params: {
    page: number;
    pageSize: number;
    status?: string;
    search?: string;
    isFeatured?: boolean;
    publicOnly?: boolean;
  }) {
    const { page, pageSize, status, search, isFeatured, publicOnly } = params;
    const conditions = [];
    if (publicOnly) {
      conditions.push(eq(campaigns.status, "ACTIVE"));
      // Also include completed for archive display
    }
    if (status) conditions.push(eq(campaigns.status, status as never));
    if (isFeatured !== undefined) conditions.push(eq(campaigns.isFeatured, isFeatured));
    if (search) conditions.push(ilike(campaigns.name, `%${search}%`));
    const where = conditions.length ? and(...conditions) : undefined;

    const [rows, countRows] = await Promise.all([
      this.baseQuery()
        .where(where)
        .orderBy(desc(campaigns.createdAt))
        .limit(pageSize)
        .offset((page - 1) * pageSize),
      this.db.select({ id: campaigns.id }).from(campaigns).where(where),
    ]);

    const items = await Promise.all(
      rows.map(async (r) => ({
        ...this.shape(r),
        ...(await this.stats(r.campaign.id)),
      })),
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
    const [row] = await this.baseQuery().where(eq(campaigns.slug, slug)).limit(1);
    if (
      !row ||
      (publicOnly && !["ACTIVE", "COMPLETED"].includes(row.campaign.status))
    ) {
      throw new NotFoundException("Campaign not found");
    }
    const updates = await this.db
      .select()
      .from(campaignUpdates)
      .where(eq(campaignUpdates.campaignId, row.campaign.id))
      .orderBy(desc(campaignUpdates.publishedAt));
    return {
      ...this.shape(row),
      ...(await this.stats(row.campaign.id)),
      updates,
    };
  }

  async getById(id: string) {
    const [row] = await this.baseQuery().where(eq(campaigns.id, id)).limit(1);
    if (!row) throw new NotFoundException("Campaign not found");
    const updates = await this.db
      .select()
      .from(campaignUpdates)
      .where(eq(campaignUpdates.campaignId, id))
      .orderBy(desc(campaignUpdates.publishedAt));
    const donationRows = await this.db
      .select()
      .from(donations)
      .where(eq(donations.campaignId, id))
      .orderBy(desc(donations.createdAt))
      .limit(50);
    return {
      ...this.shape(row),
      ...(await this.stats(id)),
      updates,
      recentDonations: donationRows,
    };
  }

  async create(input: CampaignInput, actorId?: string) {
    const slug = input.slug || slugify(input.name);
    await this.ensureSlugFree(slug);
    const [c] = await this.db
      .insert(campaigns)
      .values({
        name: input.name,
        slug,
        shortDescription: input.shortDescription ?? null,
        description: input.description ?? null,
        featuredImageId: input.featuredImageId ?? null,
        goalAmount: input.goalAmount,
        currency: input.currency,
        suggestedAmounts: input.suggestedAmounts ?? [],
        status: input.status,
        isFeatured: input.isFeatured,
        startDate: input.startDate ? new Date(input.startDate) : null,
        endDate: input.endDate ? new Date(input.endDate) : null,
        seoTitle: input.seoTitle ?? null,
        seoDescription: input.seoDescription ?? null,
        socialImageId: input.socialImageId ?? null,
        createdById: actorId ?? null,
      })
      .returning();
    await this.audit.log({
      userId: actorId,
      action: "campaign.created",
      resource: "campaign",
      resourceId: c.id,
      newValue: { name: c.name, goal: c.goalAmount },
    });
    return this.getById(c.id);
  }

  async update(id: string, input: Partial<CampaignInput>, actorId?: string) {
    const existing = await this.getById(id);
    const slug = input.slug ?? existing.slug;
    if (slug !== existing.slug) await this.ensureSlugFree(slug, id);

    await this.db
      .update(campaigns)
      .set({
        name: input.name ?? existing.name,
        slug,
        shortDescription:
          input.shortDescription !== undefined ? input.shortDescription : existing.shortDescription,
        description: input.description !== undefined ? input.description : existing.description,
        featuredImageId:
          input.featuredImageId !== undefined ? input.featuredImageId : existing.featuredImageId,
        goalAmount: input.goalAmount ?? existing.goalAmount,
        currency: input.currency ?? existing.currency,
        suggestedAmounts: input.suggestedAmounts ?? existing.suggestedAmounts,
        status: input.status ?? existing.status,
        isFeatured: input.isFeatured ?? existing.isFeatured,
        startDate:
          input.startDate !== undefined
            ? input.startDate
              ? new Date(input.startDate)
              : null
            : existing.startDate,
        endDate:
          input.endDate !== undefined
            ? input.endDate
              ? new Date(input.endDate)
              : null
            : existing.endDate,
        seoTitle: input.seoTitle !== undefined ? input.seoTitle : existing.seoTitle,
        seoDescription:
          input.seoDescription !== undefined ? input.seoDescription : existing.seoDescription,
        socialImageId:
          input.socialImageId !== undefined ? input.socialImageId : existing.socialImageId,
        updatedAt: new Date(),
      })
      .where(eq(campaigns.id, id));

    await this.audit.log({
      userId: actorId,
      action: "campaign.updated",
      resource: "campaign",
      resourceId: id,
      oldValue: { status: existing.status },
      newValue: { status: input.status ?? existing.status },
    });
    return this.getById(id);
  }

  async setStatus(id: string, status: string, actorId?: string) {
    return this.update(id, { status: status as CampaignInput["status"] }, actorId);
  }

  async remove(id: string, actorId?: string) {
    const existing = await this.getById(id);
    await this.db.delete(campaigns).where(eq(campaigns.id, id));
    await this.audit.log({
      userId: actorId,
      action: "campaign.deleted",
      resource: "campaign",
      resourceId: id,
      oldValue: { name: existing.name },
    });
    return { success: true };
  }

  // ─── Updates ─────────────────────────────────────────────────────────────

  async addUpdate(campaignId: string, input: CampaignUpdateInput, actorId?: string) {
    await this.getById(campaignId);
    const [u] = await this.db
      .insert(campaignUpdates)
      .values({
        campaignId,
        title: input.title,
        body: input.body,
        publishedAt: input.publishedAt ? new Date(input.publishedAt) : new Date(),
      })
      .returning();
    await this.audit.log({
      userId: actorId,
      action: "campaign.update_added",
      resource: "campaign",
      resourceId: campaignId,
    });
    return u;
  }

  async deleteUpdate(updateId: string, actorId?: string) {
    await this.db.delete(campaignUpdates).where(eq(campaignUpdates.id, updateId));
    await this.audit.log({
      userId: actorId,
      action: "campaign.update_deleted",
      resource: "campaign_update",
      resourceId: updateId,
    });
    return { success: true };
  }

  private async ensureSlugFree(slug: string, excludeId?: string) {
    const [existing] = await this.db
      .select({ id: campaigns.id })
      .from(campaigns)
      .where(eq(campaigns.slug, slug))
      .limit(1);
    if (existing && existing.id !== excludeId) {
      throw new ConflictException(`Slug "${slug}" is already in use`);
    }
  }
}
