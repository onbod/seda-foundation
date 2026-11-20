import {
  BadGatewayException,
  Injectable,
  Logger,
  UnauthorizedException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { createHmac, timingSafeEqual } from "crypto";

export interface MonimeCheckoutResult {
  checkoutId: string;
  checkoutUrl: string;
}

export interface MonimeWebhookEvent {
  eventId: string;
  eventType: string;
  checkoutId?: string;
  orderId?: string;
  status?: string;
  amount?: number;
  currency?: string;
  paymentMethod?: string;
  payload: Record<string, unknown>;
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

  private get authHeader(): string {
    const apiKey = this.config.get<string>("MONIME_API_KEY") ?? "";
    const secret = this.config.get<string>("MONIME_SECRET") ?? "";
    return `Basic ${Buffer.from(`${apiKey}:${secret}`).toString("base64")}`;
  }

  /**
   * Create a Monime checkout session.
   * Docs: POST /api/checkout/v1/checkout
   */
  async createCheckout(input: {
    orderId: string; // our donation reference
    amount: string; // major units, e.g. "25.00"
    currency: string;
    description?: string;
    redirectUrl?: string;
    cancelUrl?: string;
  }): Promise<MonimeCheckoutResult> {
    const res = await fetch(`${this.baseUrl}/api/checkout/v1/checkout`, {
      method: "POST",
      headers: {
        Authorization: this.authHeader,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        orderId: input.orderId,
        paymentMethod: "momo",
        redirectUrl:
          input.redirectUrl ??
          `${process.env.NEXT_PUBLIC_SITE_URL}/donate/thank-you`,
        cancelUrl:
          input.cancelUrl ??
          `${process.env.NEXT_PUBLIC_SITE_URL}/donate?cancelled=true`,
        metadata: {
          amount: input.amount,
          currency: input.currency,
          description: input.description ?? "Donation to Dream Big for Children",
        },
      }),
    });

    const body = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!res.ok) {
      this.logger.error(`Monime checkout failed: ${res.status} ${JSON.stringify(body)}`);
      throw new BadGatewayException("Could not create payment session");
    }

    const checkoutId = String(body.checkoutId ?? body.checkout_id ?? "");
    const checkoutUrl = String(body.checkoutUrl ?? body.checkout_url ?? "");
    if (!checkoutId || !checkoutUrl) {
      this.logger.error(`Monime unexpected response: ${JSON.stringify(body)}`);
      throw new BadGatewayException("Invalid payment provider response");
    }
    return { checkoutId, checkoutUrl };
  }

  /**
   * Verify a Monime webhook signature.
   * Monime signs webhook payloads with the webhook secret; we accept the
   * signature from common header names and compare HMAC-SHA256 hex.
   */
  verifyWebhookSignature(
    rawBody: string,
    signatureHeader: string | undefined,
  ): boolean {
    const secret = this.config.get<string>("MONIME_WEBHOOK_SECRET");
    if (!secret) {
      this.logger.warn("MONIME_WEBHOOK_SECRET not configured — rejecting webhook");
      return false;
    }
    if (!signatureHeader) return false;

    const expected = createHmac("sha256", secret).update(rawBody).digest("hex");
    const provided = signatureHeader.replace(/^sha256=/i, "").trim();
    try {
      return timingSafeEqual(
        Buffer.from(expected, "hex"),
        Buffer.from(provided, "hex"),
      );
    } catch {
      // Fall back to plain string comparison if lengths differ
      return expected === provided;
    }
  }

  /**
   * Normalize a Monime webhook payload into a canonical event.
   * Monime sends checkout events such as "checkout.success",
   * "checkout.failed", "checkout.cancelled".
   */
  parseWebhookEvent(payload: Record<string, unknown>): MonimeWebhookEvent {
    const data = (payload.data ?? payload) as Record<string, unknown>;
    const meta = (data.metadata ?? {}) as Record<string, unknown>;

    const eventType = String(
      payload.event ?? payload.type ?? data.status ?? "unknown",
    ).toLowerCase();

    const statusRaw = String(data.status ?? eventType).toLowerCase();
    const status = statusRaw.includes("success") || statusRaw === "completed"
      ? "SUCCESSFUL"
      : statusRaw.includes("fail")
        ? "FAILED"
        : statusRaw.includes("cancel")
          ? "CANCELLED"
          : "PROCESSING";

    return {
      eventId: String(
        payload.id ?? payload.eventId ?? data.checkoutId ?? data.orderId ?? "",
      ),
      eventType,
      checkoutId: data.checkoutId ? String(data.checkoutId) : undefined,
      orderId: String(data.orderId ?? meta.orderId ?? ""),
      status,
      amount: data.amount != null ? Number(data.amount) : undefined,
      currency: data.currency ? String(data.currency) : undefined,
      paymentMethod: data.paymentMethod ? String(data.paymentMethod) : undefined,
      payload,
    };
  }
}

export function unauthorizedWebhook(): never {
  throw new UnauthorizedException("Invalid webhook signature");
}
