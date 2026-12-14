import { Inject, Injectable } from "@nestjs/common";
import { desc, eq } from "drizzle-orm";
import { contactMessages } from "@dbc/database/schema";
import type { Database } from "@dbc/database";
import { DB } from "../database/database.module";
import type { ContactInput } from "@dbc/validation";
import { BrevoService } from "../integrations/brevo/brevo.service";

@Injectable()
export class ContactService {
  constructor(
    @Inject(DB) private db: Database,
    private brevo: BrevoService,
  ) {}

  async submit(input: ContactInput) {
    const [message] = await this.db
      .insert(contactMessages)
      .values({
        name: input.name,
        email: input.email,
        phone: input.phone ?? null,
        subject: input.subject,
        message: input.message,
      })
      .returning();

    // Notify the organisation.
    const adminEmail = process.env.CONTACT_NOTIFY_EMAIL;
    await this.brevo.sendEmail({
      to: adminEmail ?? process.env.BREVO_FROM_EMAIL ?? "info@sedaafricafoundation.org",
      replyTo: input.email,
      subject: `Website enquiry: ${input.subject}`,
      html: `
        <p><strong>From:</strong> ${input.name} &lt;${input.email}&gt;${input.phone ? ` · ${input.phone}` : ""}</p>
        <p><strong>Subject:</strong> ${input.subject}</p>
        <hr/>
        <p>${input.message.replace(/\n/g, "<br/>")}</p>`,
    });

    // Optional confirmation to the visitor.
    await this.brevo.sendEmail({
      to: input.email,
      subject: "We received your message — SEDA Foundation",
      html: `<p>Hi ${input.name},</p><p>Thank you for contacting the SEDA Foundation. We've received your message and will get back to you soon.</p><p>With gratitude,<br/>The SEDA Foundation team</p>`,
    });

    return { id: message.id, received: true };
  }

  async list(params: { page: number; pageSize: number }) {
    const { page, pageSize } = params;
    const [rows, countRows] = await Promise.all([
      this.db
        .select()
        .from(contactMessages)
        .orderBy(desc(contactMessages.createdAt))
        .limit(pageSize)
        .offset((page - 1) * pageSize),
      this.db.select({ id: contactMessages.id }).from(contactMessages),
    ]);
    return {
      items: rows,
      total: countRows.length,
      page,
      pageSize,
      totalPages: Math.ceil(countRows.length / pageSize),
    };
  }

  async markRead(id: string) {
    await this.db
      .update(contactMessages)
      .set({ isRead: true })
      .where(eq(contactMessages.id, id));
    return { success: true };
  }
}
