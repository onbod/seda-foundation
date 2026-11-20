import {
  Controller,
  Headers,
  HttpCode,
  Inject,
  Logger,
  Post,
  RawBodyRequest,
  Req,
  UnauthorizedException,
} from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { Throttle } from "@nestjs/throttler";
import { eq, and, desc } from "drizzle-orm";
import type { FastifyRequest } from "fastify";
import {
  payments,
  paymentEvents,
  paymentWebhooks,
  donations,
} from "@dbc/database/schema";
import type { Database } from "@dbc/database";
import { DB } from "../../database/database.module";
import { MonimeService } from "../../integrations/monime/monime.service";
import { DonationsService } from "../donations/donations.service";
import { Public } from "../../common/decorators";

@ApiTags("payments")
@Controller("payments")
export class PaymentsController {
  private readonly logger = new Logger(PaymentsController.name);

  constructor(
    @Inject(DB) private db: Database,
    private monime: MonimeService,
    private donationsService: DonationsService,
  ) {}

  /**
   * Monime webhook endpoint.
   * Verifies signature → idempotency → updates payment + donation in a
   * transaction → records event → sends receipt once.
   */
  @Public()
  @Throttle({ default: { limit: 60, ttl: 60_000 } })
  @Post("webhooks/monime")
  @HttpCode(200)
  async monimeWebhook(
    @Req() req: RawBodyRequest<FastifyRequest>,
    @Headers("monime-signature") monimeSig?: string,
    @Headers("x-monime-signature") xMonimeSig?: string,
    @Headers("x-signature") xSig?: string,
  ) {
    const rawBody = req.rawBody?.toString("utf8") ?? JSON.stringify(req.body ?? {});
    const signature = monimeSig ?? xMonimeSig ?? xSig;

    if (!this.monime.verifyWebhookSignature(rawBody, signature)) {
      throw new UnauthorizedException("Invalid webhook signature");
    }

    const payload = (typeof req.body === "object" && req.body !== null
      ? req.body
      : JSON.parse(rawBody)) as Record<string, unknown>;

    const event = this.monime.parseWebhookEvent(payload);
    if (!event.eventId) {
      // Cannot dedupe without an id — acknowledge but don't process.
      this.logger.warn("Monime webhook missing event id");
      return { received: true, processed: false };
    }

    // ── Idempotency: record webhook first; unique(provider, eventId) ──
    const [webhook] = await this.db
      .insert(paymentWebhooks)
      .values({
        provider: "monime",
        eventId: event.eventId,
        eventType: event.eventType,
        payload: payload as never,
        signature: signature ?? null,
      })
      .onConflictDoNothing()
      .returning();

    if (!webhook) {
      // Already seen — return 200 without reprocessing.
      return { received: true, processed: false, duplicate: true };
    }

    try {
      await this.processEvent(event, payload);
      await this.db
        .update(paymentWebhooks)
        .set({ processedAt: new Date() })
        .where(eq(paymentWebhooks.id, webhook.id));
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      this.logger.error(`Webhook processing failed: ${message}`);
      await this.db
        .update(paymentWebhooks)
        .set({ processingError: message })
        .where(eq(paymentWebhooks.id, webhook.id));
      // Return 500 so Monime retries.
      throw err;
    }

    return { received: true, processed: true };
  }

  private async processEvent(
    event: ReturnType<MonimeService["parseWebhookEvent"]>,
    payload: Record<string, unknown>,
  ) {
    // Locate the payment by checkoutId or donation reference (orderId).
    const conditions = [];
    if (event.checkoutId) {
      conditions.push(eq(payments.checkoutId, event.checkoutId));
    }
    if (event.orderId) {
      conditions.push(eq(payments.providerReference, event.orderId));
    }
    // Also match via donation reference
    const donationRef = event.orderId;

    let payment: typeof payments.$inferSelect | undefined;
    if (conditions.length) {
      [payment] = await this.db
        .select()
        .from(payments)
        .where(and(...conditions))
        .limit(1);
    }

    // Fallback: find donation by reference, then its latest payment.
    if (!payment && donationRef) {
      const [donation] = await this.db
        .select()
        .from(donations)
        .where(eq(donations.reference, donationRef))
        .limit(1);
      if (donation) {
        [payment] = await this.db
          .select()
          .from(payments)
          .where(eq(payments.donationId, donation.id))
          .orderBy(desc(payments.createdAt))
          .limit(1);
      }
    }

    if (!payment) {
      this.logger.warn(
        `No payment found for webhook event ${event.eventId} (orderId=${event.orderId}, checkoutId=${event.checkoutId})`,
      );
      return;
    }

    // Don't regress terminal states.
    if (["SUCCESSFUL", "REFUNDED"].includes(payment.status) && event.status !== "SUCCESSFUL") {
      return;
    }

    await this.db.transaction(async (tx) => {
      await tx
        .update(payments)
        .set({
          status: event.status as never,
          method: event.paymentMethod ?? payment.method,
          providerReference:
            event.checkoutId ?? payment.providerReference,
          metadata: payload as never,
          failureReason:
            event.status === "FAILED" ? event.eventType : payment.failureReason,
          updatedAt: new Date(),
        })
        .where(eq(payments.id, payment.id));

      await tx.insert(paymentEvents).values({
        paymentId: payment.id,
        eventType: event.eventType,
        payload: payload as never,
      });

      await tx
        .update(donations)
        .set({ status: event.status as never, updatedAt: new Date() })
        .where(eq(donations.id, payment.donationId));
    });

    if (event.status === "SUCCESSFUL") {
      // markSuccessful is idempotent; receipt sending is guarded by receiptSentAt.
      await this.donationsService.markSuccessful(payment.donationId);
      await this.donationsService.sendReceipt(payment.donationId);
    }
  }
}
