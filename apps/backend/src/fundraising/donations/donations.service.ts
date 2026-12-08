import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { and, desc, eq, gte, lte, sql } from "drizzle-orm";
import { donations, campaigns, payments } from "@dbc/database/schema";
import type { Database } from "@dbc/database";
import { DB } from "../../database/database.module";
import type {
  DashDonationInput,
  DonationCheckoutInput,
  DonationQueryInput,
} from "@dbc/validation";
import { generateReference } from "../../common/utils";
import { MonimeService } from "../../integrations/monime/monime.service";
import { BrevoService } from "../../integrations/brevo/brevo.service";
import { describeDonationType } from "@dbc/types";
import type { DonationCheckoutResponse, DonationDto } from "@dbc/types";

@Injectable()
export class DonationsService {
  constructor(
    @Inject(DB) private db: Database,
    private monime: MonimeService,
    private brevo: BrevoService,
    private config: ConfigService,
  ) {}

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

  /**
   * Create a donation + pending payment and a Monime checkout session.
   * The donation only becomes SUCCESSFUL via the verified webhook.
   */
  /** The campaign a donation is for, if any, checking it accepts donations. */
  private async openCampaign(campaignId?: string | null) {
    if (!campaignId) return null;
    const [c] = await this.db
      .select()
      .from(campaigns)
      .where(eq(campaigns.id, campaignId))
      .limit(1);
    if (!c) throw new NotFoundException("Campaign not found");
    if (!["ACTIVE", "COMPLETED"].includes(c.status)) {
      throw new BadRequestException("This campaign is not accepting donations");
    }
    return c;
  }

  /** Monime only accepts the currency of the Space's financial account. */
  private get acceptedCurrency() {
    return (this.config.get<string>("MONIME_CURRENCY") ?? "SLE").toUpperCase();
  }

  /**
   * Start a donation from the Dash dot. Unlike the website, the dot takes
   * the payment itself through Dash's payment sheet, so this only records a
   * PENDING donation and returns the reference the dot must use as the
   * order reference. The donation is marked paid only after the server
   * verifies the payment with Monime (PaymentsController.confirmDash).
   */
  async createDashDonation(input: DashDonationInput) {
    const campaign = await this.openCampaign(input.campaignId);
    const currency = this.acceptedCurrency;
    const reference = generateReference("DBC");
    const amount = input.amount.toFixed(2);

    const [donation] = await this.db
      .insert(donations)
      .values({
        reference,
        campaignId: campaign?.id ?? null,
        donorName: input.donorName || null,
        donorEmail: input.donorEmail ? input.donorEmail.toLowerCase() : null,
        isAnonymous: input.isAnonymous || !input.donorName,
        amount,
        currency,
        status: "PENDING",
        message: input.message ?? null,
      })
      .returning();

    await this.db.insert(payments).values({
      donationId: donation.id,
      provider: "monime-dash",
      amount,
      currency,
      status: "PENDING",
    });

    return {
      reference,
      orderName: campaign ? `Donation: ${campaign.name}` : "Donation to Dream Big for Children",
      currency,
      // What the dot passes as the line item's unitPrice.value.
      amountMinor: Math.round(input.amount * 100),
    };
  }

  async createCheckout(input: DonationCheckoutInput): Promise<DonationCheckoutResponse> {
    const campaign = await this.openCampaign(input.campaignId);

    const currency = input.currency.toUpperCase();
    const accepted = this.acceptedCurrency;
    if (currency !== accepted) {
      throw new BadRequestException(`Donations can only be made in ${accepted}.`);
    }

    const reference = generateReference("DBC");
    const amount = input.amount.toFixed(2);

    const [donation] = await this.db
      .insert(donations)
      .values({
        reference,
        campaignId: campaign?.id ?? null,
        donorName: input.donorName,
        donorEmail: input.donorEmail.toLowerCase().trim(),
        donorPhone: input.donorPhone ?? null,
        isAnonymous: input.isAnonymous,
        amount,
        currency: input.currency.toUpperCase(),
        status: "PENDING",
        // A campaign gift is designated by the campaign itself.
        donationType: campaign ? "GENERAL" : input.donationType,
        supportArea:
          !campaign && input.donationType === "SPECIFIC_NEED" ? (input.supportArea ?? null) : null,
        message: input.message ?? null,
      })
      .returning();

    const [payment] = await this.db
      .insert(payments)
      .values({
        donationId: donation.id,
        provider: "monime",
        amount,
        currency: input.currency.toUpperCase(),
        status: "PENDING",
      })
      .returning();

    // Monime returns the donor here; the API then redirects to the website.
    // Built server-side (not from input.returnUrl) so it can't be pointed
    // at another site.
    const apiUrl = (
      this.config.get<string>("API_PUBLIC_URL") ??
      this.config.get<string>("NEXT_PUBLIC_API_URL") ??
      "http://localhost:4000"
    ).replace(/\/$/, "");
    const returnUrl = `${apiUrl}/api/v1/payments/monime/return?reference=${encodeURIComponent(reference)}`;

    const checkout = await this.monime.createCheckout({
      orderId: reference,
      amount,
      currency: input.currency.toUpperCase(),
      description: campaign
        ? `Donation — ${campaign.name}`
        : donation.donationType === "GENERAL"
          ? "Donation to Dream Big for Children"
          : `Donation — ${describeDonationType(donation.donationType, donation.supportArea)}`,
      successUrl: returnUrl,
      cancelUrl: `${returnUrl}&outcome=cancel`,
    });

    await this.db
      .update(payments)
      .set({
        checkoutId: checkout.checkoutId,
        providerReference: checkout.checkoutId,
        status: "PROCESSING",
        updatedAt: new Date(),
      })
      .where(eq(payments.id, payment.id));

    return {
      donationId: donation.id,
      paymentId: payment.id,
      checkoutUrl: checkout.checkoutUrl,
      reference,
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

  async getByReference(reference: string) {
    const [row] = await this.db
      .select({ donation: donations, campaignName: campaigns.name })
      .from(donations)
      .leftJoin(campaigns, eq(donations.campaignId, campaigns.id))
      .where(eq(donations.reference, reference))
      .limit(1);
    if (!row) throw new NotFoundException("Donation not found");
    return this.toDto(row.donation, row.campaignName);
  }

  /** Public status check for the thank-you page — minimal exposure. */
  async publicStatus(reference: string) {
    const d = await this.getByReference(reference);
    return {
      reference: d.reference,
      status: d.status,
      amount: d.amount,
      currency: d.currency,
      campaignName: d.campaignName,
      createdAt: d.createdAt,
    };
  }

  /** Called by PaymentsService when a webhook confirms success. */
  async markSuccessful(donationId: string) {
    const [d] = await this.db
      .update(donations)
      .set({ status: "SUCCESSFUL", updatedAt: new Date() })
      .where(and(eq(donations.id, donationId), sql`${donations.status} != 'SUCCESSFUL'`))
      .returning();
    return d;
  }

  async markStatus(donationId: string, status: string) {
    await this.db
      .update(donations)
      .set({ status: status as never, updatedAt: new Date() })
      .where(eq(donations.id, donationId));
  }

  async sendReceipt(donationId: string) {
    const detail = await this.getById(donationId);
    if (!detail.donorEmail || detail.isAnonymous) return false;
    if (detail.status !== "SUCCESSFUL") return false;

    const [d] = await this.db
      .select()
      .from(donations)
      .where(eq(donations.id, donationId))
      .limit(1);
    if (d?.receiptSentAt) return false; // idempotent

    const ok = await this.brevo.sendDonationReceipt({
      to: detail.donorEmail,
      donorName: detail.donorName ?? "Friend",
      amount: detail.amount,
      currency: detail.currency,
      reference: detail.reference,
      campaignName: detail.campaignName,
    });
    if (ok) {
      await this.db
        .update(donations)
        .set({ receiptSentAt: new Date() })
        .where(eq(donations.id, donationId));
    }
    return ok;
  }
}
