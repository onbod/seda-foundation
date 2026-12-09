import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import { and, desc, eq, sql } from "drizzle-orm";
import { pledges } from "@dbc/database/schema";
import type { Database } from "@dbc/database";
import { DB } from "../../database/database.module";
import type { PledgeInput, PledgeQueryInput, PledgeUpdateInput } from "@dbc/validation";
import type { PledgeDto } from "@dbc/types";
import { BrevoService } from "../../integrations/brevo/brevo.service";

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

@Injectable()
export class PledgesService {
  constructor(
    @Inject(DB) private db: Database,
    private brevo: BrevoService,
  ) {}

  private toDto(p: typeof pledges.$inferSelect): PledgeDto {
    return {
      ...p,
      createdAt: p.createdAt.toISOString(),
      updatedAt: p.updatedAt.toISOString(),
    };
  }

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
    // Notify the organisation; failures are logged inside BrevoService and don't block the pledge.
    const notify = process.env.CONTACT_NOTIFY_EMAIL || process.env.BREVO_FROM_EMAIL;
    if (notify) await this.brevo.sendEmail({
      to: notify,
      replyTo: p.email,
      subject: `New pledge: ${amount} (${p.frequency})`,
      html: `
        <p><strong>${esc(p.name)}</strong> &lt;${esc(p.email)}&gt;${p.phone ? ` · ${esc(p.phone)}` : ""}</p>
        <p>Amount: <strong>${esc(amount)}</strong> · ${esc(p.frequency)}</p>
        ${p.paymentMethod ? `<p>Preferred method: ${esc(p.paymentMethod)}</p>` : ""}
        ${p.expectedDate ? `<p>Expected date: ${esc(p.expectedDate)}</p>` : ""}
        ${p.message ? `<hr/><p>${esc(p.message).replace(/\n/g, "<br/>")}</p>` : ""}`,
    });

    return { id: p.id, received: true };
  }

  async list({ page, pageSize, status, search }: PledgeQueryInput) {
    const conditions = [];
    if (status) conditions.push(eq(pledges.status, status));
    if (search) {
      const like = `%${search}%`;
      conditions.push(sql`(${pledges.name} ILIKE ${like} OR ${pledges.email} ILIKE ${like})`);
    }
    const where = conditions.length ? and(...conditions) : undefined;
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

  async update(id: string, input: PledgeUpdateInput) {
    const [p] = await this.db
      .update(pledges)
      .set({ ...input, updatedAt: new Date() })
      .where(eq(pledges.id, id))
      .returning();
    if (!p) throw new NotFoundException("Pledge not found");
    return this.toDto(p);
  }

  async remove(id: string) {
    const [p] = await this.db.delete(pledges).where(eq(pledges.id, id)).returning({ id: pledges.id });
    if (!p) throw new NotFoundException("Pledge not found");
    return { success: true };
  }
}
