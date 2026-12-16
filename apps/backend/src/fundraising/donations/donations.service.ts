import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import { and, desc, eq, sql, type SQL } from "drizzle-orm";
import { donations, campaigns, payments, users } from "@dbc/database/schema";
import type { Database } from "@dbc/database";
import { DB } from "../../database/database.module";
import type { DonationQueryInput, DonationRecordInput } from "@dbc/validation";
import type { DonationDto } from "@dbc/types";
import { AuditService } from "../../audit/audit.service";

/**
 * Donation records for the CMS. SEDA takes donations by mobile money, bank transfer
 * and cash (the details are on the website's Donate page), so staff record each gift
 * here once it has arrived. Older online records and their payment history stay viewable.
 */
@Injectable()
export class DonationsService {
  constructor(
    @Inject(DB) private db: Database,
    private audit: AuditService,
  ) {}

  /** The day the money arrived: the recorded date, or when an online gift was made. */
  private readonly receivedOn = sql`coalesce(${donations.receivedAt}, ${donations.createdAt})`;

  private toDto(d: typeof donations.$inferSelect, extra: { campaignName?: string | null; recordedByName?: string | null } = {}): DonationDto {
    return {
      id: d.id,
      reference: d.reference,
      campaignId: d.campaignId,
      campaignName: extra.campaignName ?? null,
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
      source: d.source,
      paymentMethod: d.paymentMethod,
      paymentReference: d.paymentReference,
      receivedAt: (d.receivedAt ?? d.createdAt).toISOString(),
      adminNotes: d.adminNotes,
      recordedByName: extra.recordedByName ?? null,
      createdAt: d.createdAt.toISOString(),
      updatedAt: d.updatedAt.toISOString(),
    };
  }

  private conditions(params: Partial<DonationQueryInput>): SQL | undefined {
    const { status, campaignId, currency, search, from, to, source, paymentMethod, focusArea } = params;
    const c: SQL[] = [];
    if (status) c.push(eq(donations.status, status));
    if (campaignId) c.push(eq(donations.campaignId, campaignId));
    if (currency) c.push(eq(donations.currency, currency.toUpperCase()));
    if (source) c.push(eq(donations.source, source));
    if (paymentMethod) c.push(eq(donations.paymentMethod, paymentMethod));
    if (focusArea) c.push(eq(donations.supportArea, focusArea));
    // Plain dates cover the whole day; "to" is inclusive.
    if (from) c.push(sql`${this.receivedOn} >= ${from.length === 10 ? `${from}T00:00:00Z` : from}::timestamptz`);
    if (to) c.push(to.length === 10 ? sql`${this.receivedOn} < (${to}::date + interval '1 day')` : sql`${this.receivedOn} <= ${to}::timestamptz`);
    if (search?.trim()) {
      const term = `%${search.trim().slice(0, 100).replace(/[\\%_]/g, (ch) => `\\${ch}`)}%`;
      c.push(sql`(${donations.reference} ILIKE ${term} OR ${donations.donorEmail} ILIKE ${term} OR ${donations.donorName} ILIKE ${term} OR ${donations.paymentReference} ILIKE ${term})`);
    }
    return c.length ? and(...c) : undefined;
  }

  async list(params: DonationQueryInput & { pageSize?: number }) {
    const { page, pageSize } = params;
    const where = this.conditions(params);
    const [rows, [{ count }]] = await Promise.all([
      this.db
        .select({ donation: donations, campaignName: campaigns.name, recordedByName: users.name })
        .from(donations)
        .leftJoin(campaigns, eq(donations.campaignId, campaigns.id))
        .leftJoin(users, eq(donations.recordedBy, users.id))
        .where(where)
        .orderBy(desc(this.receivedOn), desc(donations.createdAt))
        .limit(pageSize)
        .offset((page - 1) * pageSize),
      this.db.select({ count: sql<number>`count(*)::int` }).from(donations).where(where),
    ]);
    return {
      items: rows.map((r) => this.toDto(r.donation, r)),
      total: count,
      page,
      pageSize,
      totalPages: Math.ceil(count / pageSize),
    };
  }

  /** Totals of money received (SUCCESSFUL only), per currency, for the CMS tiles. */
  async stats() {
    const received = eq(donations.status, "SUCCESSFUL");
    const [byCurrency, thisMonth, byStatus, byMethod] = await Promise.all([
      this.db
        .select({ currency: donations.currency, total: sql<string>`coalesce(sum(${donations.amount}::numeric), 0)::text`, count: sql<number>`count(*)::int` })
        .from(donations)
        .where(received)
        .groupBy(donations.currency),
      this.db
        .select({ currency: donations.currency, total: sql<string>`coalesce(sum(${donations.amount}::numeric), 0)::text`, count: sql<number>`count(*)::int` })
        .from(donations)
        .where(and(received, sql`${this.receivedOn} >= date_trunc('month', now())`))
        .groupBy(donations.currency),
      this.db.select({ status: donations.status, count: sql<number>`count(*)::int` }).from(donations).groupBy(donations.status),
      this.db
        .select({ method: sql<string>`coalesce(${donations.paymentMethod}, 'Online')`, count: sql<number>`count(*)::int` })
        .from(donations)
        .where(received)
        .groupBy(sql`1`),
    ]);
    return {
      received: byCurrency,
      thisMonth,
      byStatus: Object.fromEntries(byStatus.map((r) => [r.status, r.count])) as Record<string, number>,
      byMethod,
      total: byStatus.reduce((n, r) => n + r.count, 0),
    };
  }

  async getById(id: string) {
    const [row] = await this.db
      .select({ donation: donations, campaignName: campaigns.name, recordedByName: users.name })
      .from(donations)
      .leftJoin(campaigns, eq(donations.campaignId, campaigns.id))
      .leftJoin(users, eq(donations.recordedBy, users.id))
      .where(eq(donations.id, id))
      .limit(1);
    if (!row) throw new NotFoundException("Donation not found");
    const paymentRows = await this.db
      .select()
      .from(payments)
      .where(eq(payments.donationId, id))
      .orderBy(desc(payments.createdAt));
    return { ...this.toDto(row.donation, row), payments: paymentRows };
  }

  /** The database values for a recorded gift. An anonymous donor's details aren't stored. */
  private values(input: Partial<DonationRecordInput>) {
    const v: Partial<typeof donations.$inferInsert> = {};
    const text = (x: string | null | undefined) => (x === undefined ? undefined : x?.trim() || null);
    if (input.isAnonymous !== undefined) v.isAnonymous = input.isAnonymous;
    if (input.isAnonymous) {
      v.donorName = null;
      v.donorEmail = null;
      v.donorPhone = null;
    } else {
      if (input.donorName !== undefined) v.donorName = text(input.donorName);
      if (input.donorEmail !== undefined) v.donorEmail = text(input.donorEmail);
      if (input.donorPhone !== undefined) v.donorPhone = text(input.donorPhone);
    }
    if (input.amount !== undefined) v.amount = input.amount.toFixed(2);
    if (input.currency !== undefined) v.currency = input.currency;
    if (input.paymentMethod !== undefined) v.paymentMethod = input.paymentMethod;
    if (input.paymentReference !== undefined) v.paymentReference = text(input.paymentReference);
    // Noon UTC keeps the chosen day the same in every timezone SEDA works in.
    if (input.receivedAt !== undefined) v.receivedAt = new Date(`${input.receivedAt}T12:00:00Z`);
    if (input.focusArea !== undefined) v.supportArea = input.focusArea;
    if (input.status !== undefined) v.status = input.status;
    if (input.message !== undefined) v.message = text(input.message);
    if (input.adminNotes !== undefined) v.adminNotes = text(input.adminNotes);
    return v;
  }

  async record(input: DonationRecordInput, actorId?: string) {
    const [d] = await this.db
      .insert(donations)
      .values({
        ...this.values(input),
        amount: input.amount.toFixed(2),
        source: "MANUAL",
        donationType: "GENERAL",
        recordedBy: actorId ?? null,
      })
      .returning();
    await this.audit.log({
      userId: actorId,
      action: "donation.recorded",
      resource: "donation",
      resourceId: d.id,
      newValue: { reference: d.reference, amount: d.amount, currency: d.currency, method: d.paymentMethod },
    });
    return this.getById(d.id);
  }

  async update(id: string, input: Partial<DonationRecordInput>, actorId?: string) {
    const existing = await this.getById(id);
    const set = this.values(input);
    await this.db.update(donations).set({ ...set, updatedAt: new Date() }).where(eq(donations.id, id));
    await this.audit.log({
      userId: actorId,
      action: "donation.updated",
      resource: "donation",
      resourceId: id,
      oldValue: { reference: existing.reference, amount: existing.amount, status: existing.status },
      newValue: { reference: existing.reference, amount: set.amount ?? existing.amount, status: set.status ?? existing.status },
    });
    return this.getById(id);
  }

  async remove(id: string, actorId?: string) {
    const existing = await this.getById(id);
    await this.db.delete(donations).where(eq(donations.id, id));
    await this.audit.log({
      userId: actorId,
      action: "donation.deleted",
      resource: "donation",
      resourceId: id,
      oldValue: { reference: existing.reference, amount: existing.amount, currency: existing.currency },
    });
    return { success: true };
  }
}
