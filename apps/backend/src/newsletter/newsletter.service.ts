import { Inject, Injectable } from "@nestjs/common";
import { eq } from "drizzle-orm";
import { newsletterSubscribers } from "@dbc/database/schema";
import type { Database } from "@dbc/database";
import { DB } from "../database/database.module";
import type { NewsletterInput } from "@dbc/validation";
import { escapeHtml as esc } from "../common/utils";
import { BrevoService } from "../integrations/brevo/brevo.service";

@Injectable()
export class NewsletterService {
  constructor(
    @Inject(DB) private db: Database,
    private brevo: BrevoService,
  ) {}

  async subscribe(input: NewsletterInput) {
    const email = input.email.toLowerCase().trim();
    const [existing] = await this.db
      .select()
      .from(newsletterSubscribers)
      .where(eq(newsletterSubscribers.email, email))
      .limit(1);

    if (existing) {
      if (existing.unsubscribedAt) {
        await this.db
          .update(newsletterSubscribers)
          .set({ unsubscribedAt: null, consentAt: new Date() })
          .where(eq(newsletterSubscribers.id, existing.id));
      }
    } else {
      await this.db.insert(newsletterSubscribers).values({
        email,
        name: input.name ?? null,
        source: input.source ?? null,
        consentAt: new Date(),
      });
    }

    // Sync to Brevo contacts.
    await this.brevo.subscribeContact(email, {
      FIRSTNAME: input.name ?? "",
      SOURCE: input.source ?? "website",
    });

    if (!existing) {
      await this.brevo.sendEmail({
        to: email,
        subject: "Welcome to the SEDA Foundation",
        html: `<p>Hi ${esc(input.name ?? "friend")},</p><p>Thank you for subscribing to updates from the SEDA Foundation (Social and Economic Development for Africa). We'll share news and stories about the communities we serve across Sierra Leone.</p><p>With gratitude,<br/>The SEDA Foundation team</p>`,
      });
    }

    return { subscribed: true };
  }

  async unsubscribe(email: string) {
    await this.db
      .update(newsletterSubscribers)
      .set({ unsubscribedAt: new Date() })
      .where(eq(newsletterSubscribers.email, email.toLowerCase().trim()));
    return { unsubscribed: true };
  }
}
