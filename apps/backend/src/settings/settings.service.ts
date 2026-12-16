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
      logoUrl: row.logoUrl ?? logo?.url ?? null,
    };
  }

  async get() {
    return this.shape(await this.getRow());
  }

  /** Email notification switches; all default to on. */
  async notificationPrefs() {
    const row = await this.getRow();
    return row.notificationPrefs ?? {};
  }

  /**
   * What the public website may see: no notification preferences, and donation
   * payment details only once an administrator has marked them confirmed.
   */
  async getPublic() {
    const { notificationPrefs: _prefs, donationDetails, ...rest } = await this.get();
    return { ...rest, donationDetails: donationDetails?.confirmed ? donationDetails : null };
  }

  async update(input: Partial<SiteSettingsInput>, actorId?: string) {
    const existing = await this.getRow();
    // Only the fields sent are changed; "" clears an optional text field.
    const set: Partial<typeof siteSettings.$inferInsert> = { updatedAt: new Date() };
    for (const [key, value] of Object.entries(input) as [keyof SiteSettingsInput, unknown][]) {
      if (value === undefined) continue;
      (set as Record<string, unknown>)[key] = value === "" ? null : value;
    }
    if (input.organisationName === "" || input.organisationName === null) delete set.organisationName;
    if (input.notificationPrefs) set.notificationPrefs = { ...existing.notificationPrefs, ...input.notificationPrefs };
    if (input.donationDetails) set.donationDetails = { ...existing.donationDetails, ...input.donationDetails };
    const [updated] = await this.db
      .update(siteSettings)
      .set(set)
      .where(eq(siteSettings.id, existing.id))
      .returning();
    await this.audit.log({
      userId: actorId,
      action: "settings.updated",
      resource: "settings",
      resourceId: existing.id,
      newValue: { name: Object.keys(input).join(", ").slice(0, 120) },
    });
    return this.shape(updated);
  }
}
