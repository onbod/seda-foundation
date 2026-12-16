import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import { and, asc, desc, eq, gte, ilike, isNotNull, isNull, lt, or, sql, type SQL } from "drizzle-orm";
import { contactMessages, contactReplies, users } from "@dbc/database/schema";
import type { Database } from "@dbc/database";
import { DB } from "../database/database.module";
import type { ContactInput, MessageReplyInput, MessageUpdateInput } from "@dbc/validation";
import { MailService, ORG_EMAIL } from "../integrations/mail/mail.service";
import { AuditService } from "../audit/audit.service";
import { SettingsService } from "../settings/settings.service";
import { escapeHtml as esc } from "../common/utils";

export type MessageFolder = "all" | "unread" | "read" | "replied" | "archived";

export interface MessageListParams {
  page: number;
  pageSize: number;
  folder?: MessageFolder;
  /** "donation": enquiries about donations (by subject). */
  type?: "donation";
  status?: string;
  search?: string;
  from?: string;
  to?: string;
}

/** Messages about giving: the contact form's "Donations and support" subject, or any subject mentioning donations. */
const isDonation = sql`${contactMessages.subject} ILIKE '%donat%'`;

@Injectable()
export class ContactService {
  constructor(
    @Inject(DB) private db: Database,
    private mail: MailService,
    private audit: AuditService,
    private settings: SettingsService,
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

    // Notify the organisation unless that kind of notification is turned off in Settings.
    const prefs = await this.settings.notificationPrefs();
    const donation = /donat/i.test(input.subject);
    const notify = donation ? prefs.donationEnquiries !== false : prefs.contactForm !== false;
    if (notify) {
      const adminEmail = process.env.CONTACT_NOTIFY_EMAIL;
      await this.mail.sendEmail({
        to: adminEmail || process.env.MAIL_FROM || ORG_EMAIL,
        replyTo: input.email,
        subject: `Website enquiry: ${input.subject}`,
        html: `
          <p><strong>From:</strong> ${esc(input.name)} &lt;${esc(input.email)}&gt;${input.phone ? ` · ${esc(input.phone)}` : ""}</p>
          <p><strong>Subject:</strong> ${esc(input.subject)}</p>
          <hr/>
          <p>${esc(input.message).replace(/\n/g, "<br/>")}</p>`,
      });
    }

    // Confirmation to the visitor.
    await this.mail.sendEmail({
      to: input.email,
      subject: "We received your message — SEDA Foundation",
      html: `<p>Hi ${esc(input.name)},</p><p>Thank you for contacting the SEDA Foundation. We've received your message and will get back to you soon.</p><p>With gratitude,<br/>The SEDA Foundation team</p>`,
    });

    return { id: message.id, received: true };
  }

  private folderCondition(folder?: MessageFolder): SQL | undefined {
    switch (folder) {
      case "unread":
        return and(isNull(contactMessages.archivedAt), eq(contactMessages.isRead, false));
      case "read":
        return and(isNull(contactMessages.archivedAt), eq(contactMessages.isRead, true));
      case "replied":
        return and(isNull(contactMessages.archivedAt), isNotNull(contactMessages.repliedAt));
      case "archived":
        return isNotNull(contactMessages.archivedAt);
      default:
        return isNull(contactMessages.archivedAt);
    }
  }

  async list(params: MessageListParams) {
    const { page, pageSize, folder, type, status, search, from, to } = params;
    const conditions: SQL[] = [];
    const f = this.folderCondition(folder);
    if (f) conditions.push(f);
    if (type === "donation") conditions.push(isDonation);
    if (status) conditions.push(eq(contactMessages.status, status));
    if (from) conditions.push(gte(contactMessages.createdAt, new Date(`${from}T00:00:00Z`)));
    if (to) conditions.push(lt(contactMessages.createdAt, new Date(new Date(`${to}T00:00:00Z`).getTime() + 86_400_000)));
    if (search) {
      const term = `%${search.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
      conditions.push(
        or(
          ilike(contactMessages.name, term),
          ilike(contactMessages.email, term),
          ilike(contactMessages.subject, term),
          ilike(contactMessages.message, term),
        ) as SQL,
      );
    }
    const where = conditions.length ? and(...conditions) : undefined;
    const [rows, countRows] = await Promise.all([
      this.db
        .select()
        .from(contactMessages)
        .where(where)
        .orderBy(desc(contactMessages.createdAt))
        .limit(pageSize)
        .offset((page - 1) * pageSize),
      this.db.select({ id: contactMessages.id }).from(contactMessages).where(where),
    ]);
    return {
      items: rows,
      total: countRows.length,
      page,
      pageSize,
      totalPages: Math.ceil(countRows.length / pageSize),
    };
  }

  /** Folder counts, optionally for donation enquiries only. */
  async counts(type?: "donation") {
    const scope = type === "donation" ? sql`and ${isDonation}` : sql``;
    const rows = (await this.db.execute(sql`
      select
        count(*) filter (where archived_at is null)::int as "all",
        count(*) filter (where archived_at is null and not is_read)::int as unread,
        count(*) filter (where archived_at is null and is_read)::int as read,
        count(*) filter (where archived_at is null and replied_at is not null)::int as replied,
        count(*) filter (where archived_at is not null)::int as archived,
        count(*) filter (where status = 'NEW')::int as status_new,
        count(*) filter (where status = 'IN_REVIEW')::int as status_in_review,
        count(*) filter (where status = 'REPLIED')::int as status_replied,
        count(*) filter (where status = 'CLOSED')::int as status_closed
      from contact_messages where true ${scope}
    `)) as unknown as { rows?: Record<string, number>[] } & Record<string, number>[];
    const r = (rows.rows ?? rows)[0] ?? {};
    return {
      all: r.all ?? 0,
      unread: r.unread ?? 0,
      read: r.read ?? 0,
      replied: r.replied ?? 0,
      archived: r.archived ?? 0,
      byStatus: { NEW: r.status_new ?? 0, IN_REVIEW: r.status_in_review ?? 0, REPLIED: r.status_replied ?? 0, CLOSED: r.status_closed ?? 0 },
    };
  }

  async get(id: string) {
    const [message] = await this.db.select().from(contactMessages).where(eq(contactMessages.id, id)).limit(1);
    if (!message) throw new NotFoundException("Message not found");
    const replies = await this.db
      .select({
        id: contactReplies.id,
        subject: contactReplies.subject,
        body: contactReplies.body,
        deliveryStatus: contactReplies.deliveryStatus,
        createdAt: contactReplies.createdAt,
        sentBy: users.name,
      })
      .from(contactReplies)
      .leftJoin(users, eq(users.id, contactReplies.userId))
      .where(eq(contactReplies.messageId, id))
      .orderBy(asc(contactReplies.createdAt));
    return { ...message, replies };
  }

  async update(id: string, input: MessageUpdateInput, actorId?: string) {
    const existing = await this.get(id);
    const set: Partial<typeof contactMessages.$inferInsert> = { updatedAt: new Date() };
    if (input.isRead !== undefined) set.isRead = input.isRead;
    if (input.status !== undefined) set.status = input.status;
    if (input.adminNotes !== undefined) set.adminNotes = input.adminNotes || null;
    if (input.archived !== undefined) set.archivedAt = input.archived ? new Date() : null;
    // Opening a new message moves it into review.
    if (input.isRead && existing.status === "NEW" && input.status === undefined) set.status = "IN_REVIEW";
    await this.db.update(contactMessages).set(set).where(eq(contactMessages.id, id));
    if (input.status !== undefined || input.archived !== undefined) {
      await this.audit.log({
        userId: actorId,
        action: input.archived ? "message.archived" : "message.updated",
        resource: "message",
        resourceId: id,
        newValue: { title: existing.subject, status: input.status },
      });
    }
    return this.get(id);
  }

  /**
   * Sends a new email from the organisation's address to anyone (not tied to
   * a website message). The audit log records who sent it, to whom and the
   * subject; the message text is not stored.
   */
  async compose(input: { to: string[]; subject: string; body: string; replyTo?: string }, actorId?: string) {
    const configured = this.mail.configured;
    const sent = configured
      ? await this.mail.sendEmail({
          to: input.to,
          replyTo: input.replyTo,
          subject: input.subject,
          html: `<p>${esc(input.body).replace(/\n/g, "<br/>")}</p>`,
        })
      : false;
    const deliveryStatus = !configured ? "NOT_CONFIGURED" : sent ? "SENT" : "FAILED";
    await this.audit.log({
      userId: actorId,
      action: "email.sent",
      resource: "email",
      newValue: { to: input.to, subject: input.subject, deliveryStatus },
    });
    return { deliveryStatus };
  }

  /** Emails a reply and records it, with whether the mail server accepted it. */
  async reply(id: string, input: MessageReplyInput, actorId?: string) {
    const message = await this.get(id);
    const configured = this.mail.configured;
    const sent = configured
      ? await this.mail.sendEmail({
          to: message.email,
          replyTo: process.env.CONTACT_NOTIFY_EMAIL || undefined,
          subject: input.subject,
          html: `<p>${esc(input.body).replace(/\n/g, "<br/>")}</p>
            <hr/><p style="color:#666;font-size:13px">In reply to your message of ${message.createdAt.toISOString().slice(0, 10)}:</p>
            <blockquote style="color:#666;font-size:13px">${esc(message.message).replace(/\n/g, "<br/>")}</blockquote>`,
        })
      : false;
    const deliveryStatus = !configured ? "NOT_CONFIGURED" : sent ? "SENT" : "FAILED";
    await this.db.insert(contactReplies).values({
      messageId: id,
      userId: actorId ?? null,
      subject: input.subject,
      body: input.body,
      deliveryStatus,
    });
    if (sent) {
      await this.db
        .update(contactMessages)
        .set({ isRead: true, status: "REPLIED", repliedAt: new Date(), updatedAt: new Date() })
        .where(eq(contactMessages.id, id));
    }
    await this.audit.log({
      userId: actorId,
      action: "message.replied",
      resource: "message",
      resourceId: id,
      newValue: { title: message.subject, deliveryStatus },
    });
    return { deliveryStatus, message: await this.get(id) };
  }

  async remove(id: string, actorId?: string) {
    const [m] = await this.db
      .delete(contactMessages)
      .where(eq(contactMessages.id, id))
      .returning({ id: contactMessages.id, subject: contactMessages.subject });
    if (!m) throw new NotFoundException("Message not found");
    await this.audit.log({ userId: actorId, action: "message.deleted", resource: "message", resourceId: id, oldValue: { title: m.subject } });
    return { success: true };
  }

  /** Kept for the old "mark read" endpoint. */
  async markRead(id: string, isRead = true, actorId?: string) {
    await this.update(id, { isRead }, actorId);
    return { success: true };
  }
}
