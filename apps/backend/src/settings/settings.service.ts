import { Inject, Injectable } from "@nestjs/common";
import { eq } from "drizzle-orm";
import { siteSettings, media } from "@dbc/database/schema";
import type { Database } from "@dbc/database";
import { DB } from "../database/database.module";
import type { SiteSettingsInput } from "@dbc/validation";
import { AuditService } from "../audit/audit.service";

@Injectable()
export class SettingsService {
  constructor(
    @Inject(DB) private db: Database,
    private audit: AuditService,
  ) {}

  private async getRow() {
    const [row] = await this.db.select().from(siteSettings).limit(1);
    if (row) return row;
    const [created] = await this.db
      .insert(siteSettings)
      .values({ organisationName: "Social and Economic Development for Africa Foundation" })
      .returning();
    return created;
  }

  private async shape(row: typeof siteSettings.$inferSelect) {
    const logo = row.logoMediaId
      ? (await this.db.select().from(media).where(eq(media.id, row.logoMediaId)).limit(1))[0]
      : null;
    return {
      ...row,
      logoUrl: logo?.url ?? null,
    };
  }

  async get() {
    return this.shape(await this.getRow());
  }

  async update(input: Partial<SiteSettingsInput>, actorId?: string) {
    const existing = await this.getRow();
    const [updated] = await this.db
      .update(siteSettings)
      .set({
        organisationName: input.organisationName ?? existing.organisationName,
        tagline: input.tagline !== undefined ? input.tagline : existing.tagline,
        email: input.email !== undefined ? input.email || null : existing.email,
        phone: input.phone !== undefined ? input.phone : existing.phone,
        address: input.address !== undefined ? input.address : existing.address,
        logoMediaId:
          input.logoMediaId !== undefined ? input.logoMediaId : existing.logoMediaId,
        faviconMediaId:
          input.faviconMediaId !== undefined ? input.faviconMediaId : existing.faviconMediaId,
        socialLinks: input.socialLinks ?? existing.socialLinks,
        seoTitle: input.seoTitle !== undefined ? input.seoTitle : existing.seoTitle,
        seoDescription:
          input.seoDescription !== undefined ? input.seoDescription : existing.seoDescription,
        donationSuggestedAmounts:
          input.donationSuggestedAmounts ?? existing.donationSuggestedAmounts,
        donationCurrencies: input.donationCurrencies ?? existing.donationCurrencies,
        updatedAt: new Date(),
      })
      .where(eq(siteSettings.id, existing.id))
      .returning();
    await this.audit.log({
      userId: actorId,
      action: "settings.updated",
      resource: "site_settings",
      resourceId: existing.id,
    });
    return this.shape(updated);
  }
}
