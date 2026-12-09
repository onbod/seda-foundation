import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import { and, desc, eq, gte, lte, sql } from "drizzle-orm";
import { donations, campaigns, payments } from "@dbc/database/schema";
import type { Database } from "@dbc/database";
import { DB } from "../../database/database.module";
import type { DonationQueryInput } from "@dbc/validation";
import type { DonationDto } from "@dbc/types";

/**
 * Read-only access to donation records for the CMS. SEDA now takes donations
 * manually (mobile money and bank transfer shown on the website), so there is
 * no online checkout; existing records and their payment history stay viewable.
 */
@Injectable()
export class DonationsService {
  constructor(@Inject(DB) private db: Database) {}

  private toDto(d: typeof donations.$inferSelect, campaignName?: string | null): DonationDto {
    return {
      id: d.id,
      reference: d.reference,
      campaignId: d.campaignId,
      campaignName: campaignName ?? null,
      donorName: d.isAnonymous ? null : d.donorName,
      donorEmail: d.isAnonymous ? null : d.donorEmail,
      donorPhone: d.isAnonymous ? null : d.donorPhone,
      isAnonymous: d.isAnonymous,
      amount: d.amount,
      currency: d.currency,
      status: d.status,
      donationType: d.donationType as DonationDto["donationType"],
      supportArea: d.supportArea,
      message: d.message,
      createdAt: d.createdAt.toISOString(),
      updatedAt: d.updatedAt.toISOString(),
    };
  }

  async list(params: DonationQueryInput & { pageSize?: number }) {
    const { page, pageSize, status, campaignId, currency, search, from, to } = params;
    const conditions = [];
    if (status) conditions.push(eq(donations.status, status));
    if (campaignId) conditions.push(eq(donations.campaignId, campaignId));
    if (currency) conditions.push(eq(donations.currency, currency.toUpperCase()));
    if (from) conditions.push(gte(donations.createdAt, new Date(from)));
    if (to) conditions.push(lte(donations.createdAt, new Date(to)));
    if (search) {
      conditions.push(
        sql`(${donations.reference} ILIKE ${"%" + search + "%"} OR ${donations.donorEmail} ILIKE ${"%" + search + "%"} OR ${donations.donorName} ILIKE ${"%" + search + "%"})`,
      );
    }
    const where = conditions.length ? and(...conditions) : undefined;

    const [rows, countRows] = await Promise.all([
      this.db
        .select({ donation: donations, campaignName: campaigns.name })
        .from(donations)
        .leftJoin(campaigns, eq(donations.campaignId, campaigns.id))
        .where(where)
        .orderBy(desc(donations.createdAt))
        .limit(pageSize)
        .offset((page - 1) * pageSize),
      this.db.select({ id: donations.id }).from(donations).where(where),
    ]);

    return {
      items: rows.map((r) => this.toDto(r.donation, r.campaignName)),
      total: countRows.length,
      page,
      pageSize,
      totalPages: Math.ceil(countRows.length / pageSize),
    };
  }

  async getById(id: string) {
    const [row] = await this.db
      .select({ donation: donations, campaignName: campaigns.name })
      .from(donations)
      .leftJoin(campaigns, eq(donations.campaignId, campaigns.id))
      .where(eq(donations.id, id))
      .limit(1);
    if (!row) throw new NotFoundException("Donation not found");
    const paymentRows = await this.db
      .select()
      .from(payments)
      .where(eq(payments.donationId, id))
      .orderBy(desc(payments.createdAt));
    return { ...this.toDto(row.donation, row.campaignName), payments: paymentRows };
  }
}
