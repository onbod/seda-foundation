import {
  All,
  BadRequestException,
  Body,
  Controller,
  Headers,
  HttpCode,
  Inject,
  Logger,
  NotFoundException,
  Param,
  Post,
  Query,
  type RawBodyRequest,
  Req,
  Res,
  UnauthorizedException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { ApiTags } from "@nestjs/swagger";
import { Throttle } from "@nestjs/throttler";
import { eq, desc } from "drizzle-orm";
import type { FastifyReply, FastifyRequest } from "fastify";
import {
  payments,
  paymentEvents,
  paymentWebhooks,
  donations,
} from "@dbc/database/schema";
import type { Database } from "@dbc/database";
import { DB } from "../../database/database.module";
import {
  MonimeService,
  mapSessionStatus,
  type MonimeWebhookEvent,
  type PaymentStatus,
} from "../../integrations/monime/monime.service";
import { dashDonationConfirmSchema } from "@dbc/validation";
import type { DashDonationConfirmInput } from "@dbc/validation";
import { ZodValidationPipe } from "../../common/pipes/zod-validation.pipe";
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
    private config: ConfigService,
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
    @Headers("monime-signature") signature?: string,
  ) {
    // The signature covers the exact bytes Monime sent, so never verify a
    // re-serialised body. Requires `rawBody: true` in NestFactory.create.
    const rawBody = req.rawBody;
    if (!rawBody) {
      this.logger.error("Raw request body unavailable — cannot verify Monime webhook");
      throw new UnauthorizedException("Invalid webhook signature");
    }

    if (!this.monime.verifyWebhookSignature(rawBody, signature)) {
      throw new UnauthorizedException("Invalid webhook signature");
    }

    const payload = JSON.parse(rawBody.toString("utf8")) as Record<string, unknown>;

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

  /**
   * Where Monime sends the donor after checkout (`successUrl` / `cancelUrl`).
   * Monime POSTs to successUrl, which a Next.js page can't accept, so the
   * API receives it, refreshes the payment from Monime, and redirects the
   * browser to the website with a 303 (turns the POST into a GET).
   *
   * Nothing in this request is trusted: the status comes from Monime's API.
   * The webhook remains the authoritative path; this just means donors
   * usually see a confirmed status straight away.
   */
  @Public()
  @Throttle({ default: { limit: 30, ttl: 60_000 } })
  @All("monime/return")
  async monimeReturn(
    @Query("reference") reference: string | undefined,
    @Query("outcome") outcome: string | undefined,
    @Res() reply: FastifyReply,
  ) {
    const siteUrl = (
      this.config.get<string>("NEXT_PUBLIC_SITE_URL") ?? "http://localhost:3000"
    ).replace(/\/$/, "");
    const ref = reference && /^[A-Za-z0-9-]{1,64}$/.test(reference) ? reference : undefined;

    if (ref) {
      try {
        await this.syncFromMonime(ref);
      } catch (err) {
        // Not fatal: the webhook will still update the donation.
        const message = err instanceof Error ? err.message : String(err);
        this.logger.warn(`Could not sync donation ${ref} on return: ${message}`);
      }
    }

    const target =
      outcome === "cancel"
        ? `${siteUrl}/donate?cancelled=true`
        : ref
          ? `${siteUrl}/donate/thank-you?reference=${encodeURIComponent(ref)}`
          : `${siteUrl}/donate/thank-you`;

    void reply.code(303).header("Location", target).send();
  }

  /** Pull the checkout session's status from Monime and apply it. */
  private async syncFromMonime(reference: string) {
    const [row] = await this.db
      .select({ payment: payments })
      .from(payments)
      .innerJoin(donations, eq(payments.donationId, donations.id))
      .where(eq(donations.reference, reference))
      .orderBy(desc(payments.createdAt))
      .limit(1);

    const payment = row?.payment;
    if (!payment?.checkoutId) return;
    if (["SUCCESSFUL", "REFUNDED", "FAILED", "CANCELLED"].includes(payment.status)) return;

    const session = await this.monime.getCheckoutSession(payment.checkoutId);
    if (session.status === "pending") return;

    await this.processEvent(
      {
        eventId: `return:${session.id}`,
        eventType: `checkout_session.${session.status}`,
        checkoutId: session.id,
        orderId: reference,
        status: mapSessionStatus(session.status),
        payload: { source: "return", session },
      },
      { source: "return", session },
    );
  }

  /**
   * Called by the Dash dot after dash.payments.request() resolves.
   * The dot's result is only a hint: every field is re-read from Monime,
   * and the payment must carry this donation's reference and amount.
   * Safe to call repeatedly (e.g. to re-check a pending mobile money code).
   */
  @Public()
  @Throttle({ default: { limit: 30, ttl: 60_000 } })
  @Post("dash/:reference/confirm")
  @HttpCode(200)
  async confirmDash(
    @Param("reference") reference: string,
    @Body(new ZodValidationPipe(dashDonationConfirmSchema)) body: DashDonationConfirmInput,
  ) {
    const [row] = await this.db
      .select({ donation: donations, payment: payments })
      .from(payments)
      .innerJoin(donations, eq(payments.donationId, donations.id))
      .where(eq(donations.reference, reference))
      .orderBy(desc(payments.createdAt))
      .limit(1);
    if (!row || row.payment.provider !== "monime-dash") {
      throw new NotFoundException("Donation not found");
    }
    const { donation, payment } = row;
    if (["SUCCESSFUL", "REFUNDED"].includes(payment.status)) {
      return { reference, status: payment.status };
    }

    // Look the payment up on Monime by the id that matches the method.
    let resourceId: string | undefined;
    let monimeStatus: string;
    let status: PaymentStatus;
    let resource: { reference?: string | null; metadata?: Record<string, unknown> | null; amount?: { value: number } | null };
    if (body.method === "card") {
      resourceId = body.checkoutSessionId;
      if (!resourceId) throw new BadRequestException("checkoutSessionId is required for card");
      const session = await this.monime.getCheckoutSession(resourceId);
      monimeStatus = session.status;
      status = mapSessionStatus(session.status);
      resource = session;
      // Let later checkout_session.* webhooks find this payment too.
      if (!payment.checkoutId) {
        await this.db
          .update(payments)
          .set({ checkoutId: resourceId, updatedAt: new Date() })
          .where(eq(payments.id, payment.id));
      }
    } else {
      resourceId = body.method === "momo" ? body.paymentCodeId : body.paymentId;
      if (!resourceId) {
        throw new BadRequestException(
          `${body.method === "momo" ? "paymentCodeId" : "paymentId"} is required for ${body.method}`,
        );
      }
      const found =
        body.method === "momo"
          ? await this.monime.getPaymentCode(resourceId)
          : await this.monime.getPayment(resourceId);
      monimeStatus = found.status;
      status =
        found.status === "completed"
          ? "SUCCESSFUL"
          : found.status === "expired"
            ? "FAILED"
            : found.status === "cancelled"
              ? "CANCELLED"
              : "PROCESSING";
      resource = found;
    }

    // The payment must be for this donation, and for its full amount.
    const ref = resource.reference ?? resource.metadata?.donationReference;
    if (ref !== reference) {
      this.logger.warn(`Dash confirm: ${resourceId} has reference ${String(ref)}, expected ${reference}`);
      throw new BadRequestException("This payment is not for this donation");
    }
    const expectedMinor = Math.round(Number(donation.amount) * 100);
    if (resource.amount?.value != null && resource.amount.value !== expectedMinor) {
      this.logger.warn(
        `Dash confirm: ${resourceId} amount ${resource.amount.value}, expected ${expectedMinor}`,
      );
      throw new BadRequestException("The payment amount does not match this donation");
    }

    if (status !== "PROCESSING") {
      await this.processEvent(
        {
          eventId: `dash:${resourceId}`,
          eventType: `dash.${body.method}.${monimeStatus}`,
          orderId: reference,
          status,
          paymentMethod: body.method,
          payload: { source: "dash", method: body.method, resource },
        },
        { source: "dash", method: body.method, resource },
      );
    }
    return { reference, status: status === "PROCESSING" ? "PENDING" : status };
  }

  private async processEvent(
    event: MonimeWebhookEvent,
    payload: Record<string, unknown>,
  ) {
    // Events that don't affect a checkout (e.g. payouts) are recorded only.
    if (!event.status) return;

    // Locate the payment by checkout session id (always present on
    // checkout_session events), then fall back to our donation reference.
    const donationRef = event.orderId;

    let payment: typeof payments.$inferSelect | undefined;
    if (event.checkoutId) {
      [payment] = await this.db
        .select()
        .from(payments)
        .where(eq(payments.checkoutId, event.checkoutId))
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

    // Already applied (e.g. by the return redirect before the webhook).
    if (payment.status === event.status) return;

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
