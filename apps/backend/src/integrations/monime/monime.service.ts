import { BadGatewayException, Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { createHash, createHmac, timingSafeEqual } from "crypto";

/**
 * Monime Checkout Sessions integration (API release caph.2025-08-23).
 *
 * Docs:
 * - Checkout sessions: https://docs.monime.io/docs/developer-resources/guides/checkout-session/overview
 * - Authentication:    https://docs.monime.io/docs/developer-resources/api-basics/authentication
 * - Webhook signing:   https://docs.monime.io/docs/developer-resources/guides/webhook/hmac-verification
 * - Webhook events:    https://docs.monime.io/docs/developer-resources/guides/webhook/structure-and-events
 *
 * Test vs live is decided by the access token (`mon_test_...` vs `mon_...`),
 * not by the base URL.
 */

export type MonimeSessionStatus = "pending" | "completed" | "cancelled" | "expired";

/** Our internal payment/donation status (matches donation_status enum). */
export type PaymentStatus = "PROCESSING" | "SUCCESSFUL" | "FAILED" | "CANCELLED";

export interface MonimeCheckoutResult {
  checkoutId: string;
  checkoutUrl: string;
}

export interface MonimeCheckoutSession {
  id: string;
  status: MonimeSessionStatus;
  reference?: string | null;
  orderNumber?: string | null;
  metadata?: Record<string, unknown> | null;
  [key: string]: unknown;
}

/** The fields we read from a Payment or Payment Code. */
export interface MonimePaymentResource {
  id: string;
  status: string; // payment: pending|processing|completed; code: + expired|cancelled
  reference?: string | null;
  amount?: { currency: string; value: number } | null;
  metadata?: Record<string, unknown> | null;
  [key: string]: unknown;
}

/** A Monime event normalised into what our payment processing needs. */
export interface MonimeWebhookEvent {
  eventId: string;
  eventType: string;
  checkoutId?: string;
  /** Our donation reference, when Monime includes it. */
  orderId?: string;
  status?: PaymentStatus;
  amount?: number;
  currency?: string;
  paymentMethod?: string;
  payload: Record<string, unknown>;
}

/** Webhook timestamps older than this (seconds) are rejected as replays. */
const SIGNATURE_MAX_AGE_SECONDS = 300;
/** Allowed clock skew for timestamps in the future (seconds). */
const SIGNATURE_MAX_FUTURE_SECONDS = 60;

export function mapSessionStatus(status: unknown): PaymentStatus {
  switch (String(status ?? "").toLowerCase()) {
    case "completed":
      return "SUCCESSFUL";
    case "cancelled":
      return "CANCELLED";
    case "expired":
      // The donor never paid before the session timed out.
      return "FAILED";
    default:
      return "PROCESSING";
  }
}

@Injectable()
export class MonimeService {
  private readonly logger = new Logger(MonimeService.name);

  constructor(private config: ConfigService) {}

  private get baseUrl() {
    return (
      this.config.get<string>("MONIME_BASE_URL") ?? "https://api.monime.io"
    ).replace(/\/$/, "");
  }

  private headers(extra: Record<string, string> = {}): Record<string, string> {
    const token = this.config.get<string>("MONIME_ACCESS_TOKEN");
    const spaceId = this.config.get<string>("MONIME_SPACE_ID");
    if (!token || !spaceId) {
      this.logger.error("MONIME_ACCESS_TOKEN or MONIME_SPACE_ID is not configured");
      throw new BadGatewayException("Payment provider is not configured");
    }
    return {
      Authorization: `Bearer ${token}`,
      "Monime-Space-Id": spaceId,
      Accept: "application/json",
      ...extra,
    };
  }

  /**
   * Create a checkout session and return its hosted payment page URL.
   * POST /v1/checkout-sessions
   */
  async createCheckout(input: {
    orderId: string; // our donation reference
    amount: string; // major units, e.g. "25.00"
    currency: string;
    description?: string;
    successUrl: string;
    cancelUrl: string;
  }): Promise<MonimeCheckoutResult> {
    // Monime prices are in minor units: 25.00 → 2500.
    const minorUnits = Math.round(Number(input.amount) * 100);
    const name = input.description ?? "Donation to Dream Big for Children";

    const res = await fetch(`${this.baseUrl}/v1/checkout-sessions`, {
      method: "POST",
      headers: this.headers({
        "Content-Type": "application/json",
        // Stable per donation, so retrying the same donation never creates
        // a second session.
        "Idempotency-Key": createHash("sha256")
          .update(`checkout:${input.orderId}`)
          .digest("hex"),
      }),
      body: JSON.stringify({
        name,
        reference: input.orderId,
        successUrl: input.successUrl,
        cancelUrl: input.cancelUrl,
        lineItems: [
          {
            type: "custom",
            name,
            price: { currency: input.currency, value: minorUnits },
            quantity: 1,
          },
        ],
        metadata: { orderId: input.orderId },
      }),
    });

    const body = (await res.json().catch(() => ({}))) as {
      result?: { id?: string; redirectUrl?: string };
    };
    if (!res.ok) {
      this.logger.error(`Monime checkout failed: ${res.status} ${JSON.stringify(body)}`);
      throw new BadGatewayException("Could not create payment session");
    }

    const checkoutId = body.result?.id;
    const checkoutUrl = body.result?.redirectUrl;
    if (!checkoutId || !checkoutUrl) {
      this.logger.error(`Monime unexpected response: ${JSON.stringify(body)}`);
      throw new BadGatewayException("Invalid payment provider response");
    }
    return { checkoutId, checkoutUrl };
  }

  /**
   * Fetch a checkout session's current state from Monime.
   * GET /v1/checkout-sessions/{id}
   */
  async getCheckoutSession(id: string): Promise<MonimeCheckoutSession> {
    return this.getResource<MonimeCheckoutSession>("checkout-sessions", id);
  }

  /**
   * GET /v1/payment-codes/{id} — mobile money payments from Dash.
   * The access token needs the `paymentcode.paymentcodes:get` permission.
   */
  async getPaymentCode(id: string): Promise<MonimePaymentResource> {
    return this.getResource<MonimePaymentResource>("payment-codes", id);
  }

  /** GET /v1/payments/{id} — linked-account payments from Dash. */
  async getPayment(id: string): Promise<MonimePaymentResource> {
    return this.getResource<MonimePaymentResource>("payments", id);
  }

  private async getResource<T extends { id: string }>(collection: string, id: string): Promise<T> {
    const res = await fetch(
      `${this.baseUrl}/v1/${collection}/${encodeURIComponent(id)}`,
      { headers: this.headers() },
    );
    const body = (await res.json().catch(() => ({}))) as { result?: T };
    if (!res.ok || !body.result?.id) {
      this.logger.error(`Monime GET ${collection}/${id} failed: ${res.status} ${JSON.stringify(body)}`);
      throw new BadGatewayException("Could not verify the payment with Monime");
    }
    return body.result;
  }

  /**
   * Verify the `monime-signature` header (HMAC-SHA256).
   *
   * Header format: `t=<unix seconds>,v1=<base64 signature>`.
   * Signed string: `${t}_${rawBody}` (underscore separator), base64-encoded.
   * Must run on the exact raw request bytes, before JSON parsing.
   */
  verifyWebhookSignature(rawBody: Buffer, signatureHeader: string | undefined): boolean {
    const secret = this.config.get<string>("MONIME_WEBHOOK_SECRET");
    if (!secret) {
      this.logger.warn("MONIME_WEBHOOK_SECRET not configured — rejecting webhook");
      return false;
    }
    if (!signatureHeader) return false;

    let timestamp: string | undefined;
    const signatures: string[] = [];
    for (const part of signatureHeader.split(",")) {
      const eq = part.indexOf("=");
      if (eq === -1) continue;
      const key = part.slice(0, eq).trim();
      const value = part.slice(eq + 1).trim();
      if (key === "t") timestamp = value;
      else if (key === "v1") signatures.push(value);
    }

    const t = Number(timestamp);
    if (!timestamp || !Number.isInteger(t) || signatures.length === 0) return false;

    const now = Math.floor(Date.now() / 1000);
    if (now - t > SIGNATURE_MAX_AGE_SECONDS || t - now > SIGNATURE_MAX_FUTURE_SECONDS) {
      this.logger.warn(`Monime webhook timestamp outside tolerance (t=${t}, now=${now})`);
      return false;
    }

    const expected = createHmac("sha256", secret)
      .update(`${timestamp}_`)
      .update(rawBody)
      .digest();

    return signatures.some((sig) => {
      const provided = Buffer.from(sig, "base64");
      return provided.length === expected.length && timingSafeEqual(provided, expected);
    });
  }

  /**
   * Normalise a Monime webhook envelope:
   * `{ apiVersion, event: { id, name, timestamp }, object: { id, type }, data: {...} }`
   */
  parseWebhookEvent(payload: Record<string, unknown>): MonimeWebhookEvent {
    const event = (payload.event ?? {}) as Record<string, unknown>;
    const object = (payload.object ?? {}) as Record<string, unknown>;
    const data = (payload.data ?? {}) as Record<string, unknown>;
    const metadata = (data.metadata ?? {}) as Record<string, unknown>;

    const eventType = String(event.name ?? "unknown").toLowerCase();
    const isCheckoutEvent =
      object.type === "checkout_session" || eventType.startsWith("checkout_session.");

    const reference = data.reference ?? metadata.orderId;

    return {
      eventId: String(event.id ?? ""),
      eventType,
      checkoutId: isCheckoutEvent ? String(data.id ?? object.id ?? "") || undefined : undefined,
      orderId: reference ? String(reference) : undefined,
      // Only checkout-session events change a donation's status.
      status: isCheckoutEvent ? mapSessionStatus(data.status) : undefined,
      payload,
    };
  }
}
