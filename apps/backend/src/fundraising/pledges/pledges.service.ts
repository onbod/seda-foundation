import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import { and, desc, eq, gte, lt, sql, type SQL } from "drizzle-orm";
import { pledges } from "@dbc/database/schema";
import type { Database } from "@dbc/database";
import { DB } from "../../database/database.module";
import type { PledgeAdminInput, PledgeInput, PledgeQueryInput, PledgeUpdateInput } from "@dbc/validation";
import type { PledgeDto } from "@dbc/types";
import { MailService, ORG_EMAIL } from "../../integrations/mail/mail.service";
import { AuditService } from "../../audit/audit.service";
import { SettingsService } from "../../settings/settings.service";

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Statuses whose pledges still count as outstanding. */
const OPEN_STATUSES = ["NEW", "CONTACTED", "CONFIRMED", "PARTIALLY_FULFILLED"] as const;

const money = (n: number | null | undefined) => (n === null || n === undefined ? null : n.toFixed(2));

@Injectable()
export class PledgesService {
  constructor(
    @Inject(DB) private db: Database,
    private mail: MailService,
    private audit: AuditService,
    private settings: SettingsService,
  ) {}

  private toDto(p: typeof pledges.$inferSelect): PledgeDto {
    return {
      ...p,
      createdAt: p.createdAt.toISOString(),
      updatedAt: p.updatedAt.toISOString(),
    };
  }

  /** A pledge made through the website's public form. */
  async create(input: PledgeInput) {
    const [p] = await this.db
      .insert(pledges)
      .values({
        name: input.name,
        email: input.email,
        phone: input.phone ?? null,
        amount: input.amount.toFixed(2),
        currency: input.currency,
        frequency: input.frequency,
        paymentMethod: input.paymentMethod ?? null,
        expectedDate: input.expectedDate ?? null,
        message: input.message ?? null,
      })
      .returning();

    const amount = `${p.currency} ${Number(p.amount).toLocaleString("en-GB")}`;
    // Notify the organisation unless turned off in Settings; failures are logged
    // inside MailService and don't block the pledge.
    const notify = process.env.CONTACT_NOTIFY_EMAIL || process.env.MAIL_FROM || ORG_EMAIL;
    const prefs = await this.settings.notificationPrefs();
    if (notify && prefs.pledges !== false) await this.mail.sendEmail({
      to: notify,
      replyTo: p.email,
      subject: `New pledge ${p.reference}: ${amount} (${p.frequency})`,
      html: `
        <p><strong>${esc(p.name)}</strong> &lt;${esc(p.email)}&gt;${p.phone ? ` · ${esc(p.phone)}` : ""}</p>
        <p>Amount: <strong>${esc(amount)}</strong> · ${esc(p.frequency)}</p>
        ${p.paymentMethod ? `<p>Preferred method: ${esc(p.paymentMethod)}</p>` : ""}
        ${p.expectedDate ? `<p>Expected date: ${esc(p.expectedDate)}</p>` : ""}
        ${p.message ? `<hr/><p>${esc(p.message).replace(/\n/g, "<br/>")}</p>` : ""}`,
    });

    return { id: p.id, received: true };
  }

  /** A pledge recorded by staff, e.g. from a partner organisation. */
  async adminCreate(input: PledgeAdminInput, actorId?: string) {
    const [p] = await this.db
      .insert(pledges)
      .values({
        name: input.name,
        organisation: input.organisation ?? null,
        email: input.email,
        phone: input.phone ?? null,
        pledgeType: input.pledgeType,
        amount: input.pledgeType === "FINANCIAL" ? money(input.amount) : null,
        inKindDescription: input.pledgeType === "IN_KIND" ? input.inKindDescription ?? null : null,
        currency: input.currency,
        frequency: input.frequency,
        focusArea: input.focusArea ?? null,
        expectedDate: input.expectedDate ?? null,
        followUpDate: input.followUpDate ?? null,
        status: input.status,
        message: input.message ?? null,
        adminNotes: input.adminNotes ?? null,
      })
      .returning();
    await this.audit.log({
      userId: actorId,
      action: "pledge.created",
      resource: "pledge",
      resourceId: p.id,
      newValue: { name: p.reference },
    });
    return this.toDto(p);
  }

  private where({ status, search, focusArea, from, to }: Partial<PledgeQueryInput>) {
    const conditions: SQL[] = [];
    if (status) conditions.push(eq(pledges.status, status));
    if (focusArea) conditions.push(eq(pledges.focusArea, focusArea));
    if (from) conditions.push(gte(pledges.createdAt, new Date(`${from}T00:00:00Z`)));
    if (to) conditions.push(lt(pledges.createdAt, new Date(new Date(`${to}T00:00:00Z`).getTime() + 86_400_000)));
    if (search) {
      const like = `%${search.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
      conditions.push(
        sql`(${pledges.name} ILIKE ${like} OR ${pledges.email} ILIKE ${like} OR ${pledges.organisation} ILIKE ${like} OR ${pledges.reference} ILIKE ${like})`,
      );
    }
    return conditions.length ? and(...conditions) : undefined;
  }

  async list(query: PledgeQueryInput) {
    const { page, pageSize } = query;
    const where = this.where(query);
    const [rows, countRows] = await Promise.all([
      this.db
        .select()
        .from(pledges)
        .where(where)
        .orderBy(desc(pledges.createdAt))
        .limit(pageSize)
        .offset((page - 1) * pageSize),
      this.db.select({ id: pledges.id }).from(pledges).where(where),
    ]);
    return {
      items: rows.map((r) => this.toDto(r)),
      total: countRows.length,
      page,
      pageSize,
      totalPages: Math.ceil(countRows.length / pageSize),
    };
  }

  /** Counts by status and the outstanding value of open financial pledges, per currency. */
  async stats() {
    const byStatus = await this.db
      .select({ status: pledges.status, count: sql<number>`count(*)::int` })
      .from(pledges)
      .groupBy(pledges.status);
    const outstanding = await this.db
      .select({
        currency: pledges.currency,
        value: sql<string>`coalesce(sum(greatest(${pledges.amount} - ${pledges.fulfilledAmount}, 0)), 0)::text`,
      })
      .from(pledges)
      .where(
        and(
          eq(pledges.pledgeType, "FINANCIAL"),
          sql`${pledges.status} in (${sql.join(OPEN_STATUSES.map((s) => sql`${s}`), sql`, `)})`,
        ),
      )
      .groupBy(pledges.currency);
    const counts = Object.fromEntries(byStatus.map((r) => [r.status, Number(r.count)]));
    return {
      total: byStatus.reduce((n, r) => n + Number(r.count), 0),
      byStatus: counts,
      outstanding: outstanding.map((o) => ({ currency: o.currency, value: o.value })),
    };
  }

  async getById(id: string) {
    const [p] = await this.db.select().from(pledges).where(eq(pledges.id, id)).limit(1);
    if (!p) throw new NotFoundException("Pledge not found");
    return this.toDto(p);
  }

  async update(id: string, input: PledgeUpdateInput, actorId?: string) {
    const existing = await this.getById(id);
    const { amount, fulfilledAmount, ...rest } = input;
    const set: Partial<typeof pledges.$inferInsert> = { ...rest, updatedAt: new Date() };
    if (amount !== undefined) set.amount = money(amount);
    if (fulfilledAmount !== undefined) set.fulfilledAmount = money(fulfilledAmount)!;
    if (input.pledgeType === "IN_KIND") set.amount = null;
    const [p] = await this.db.update(pledges).set(set).where(eq(pledges.id, id)).returning();
    await this.audit.log({
      userId: actorId,
      action: "pledge.updated",
      resource: "pledge",
      resourceId: id,
      oldValue: { name: existing.reference, status: existing.status },
      newValue: { name: p.reference, status: p.status },
    });
    return this.toDto(p);
  }

  async remove(id: string, actorId?: string) {
    const [p] = await this.db
      .delete(pledges)
      .where(eq(pledges.id, id))
      .returning({ id: pledges.id, reference: pledges.reference });
    if (!p) throw new NotFoundException("Pledge not found");
    await this.audit.log({ userId: actorId, action: "pledge.deleted", resource: "pledge", resourceId: id, oldValue: { name: p.reference } });
    return { success: true };
  }
}
