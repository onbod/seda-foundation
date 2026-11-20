import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

const BREVO_API = "https://api.brevo.com/v3";

export interface SendEmailInput {
  to: string | string[];
  subject: string;
  html: string;
  replyTo?: string;
}

@Injectable()
export class BrevoService {
  private readonly logger = new Logger(BrevoService.name);

  constructor(private config: ConfigService) {}

  private get apiKey(): string | undefined {
    return this.config.get<string>("BREVO_API_KEY");
  }

  private get from() {
    return {
      email: this.config.get<string>("BREVO_FROM_EMAIL") ?? "noreply@dreambigforchildren.org",
      name: this.config.get<string>("BREVO_FROM_NAME") ?? "Dream Big for Children",
    };
  }

  async sendEmail(input: SendEmailInput): Promise<boolean> {
    if (!this.apiKey) {
      this.logger.warn("BREVO_API_KEY not set — skipping email send");
      return false;
    }
    try {
      const res = await fetch(`${BREVO_API}/smtp/email`, {
        method: "POST",
        headers: {
          "api-key": this.apiKey,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          sender: this.from,
          to: Array.isArray(input.to)
            ? input.to.map((email) => ({ email }))
            : [{ email: input.to }],
          subject: input.subject,
          htmlContent: input.html,
          ...(input.replyTo ? { replyTo: { email: input.replyTo } } : {}),
        }),
      });
      if (!res.ok) {
        this.logger.error(`Brevo send failed: ${res.status} ${await res.text()}`);
        return false;
      }
      return true;
    } catch (err) {
      this.logger.error(`Brevo send error: ${String(err)}`);
      return false;
    }
  }

  async subscribeContact(
    email: string,
    attributes: Record<string, string> = {},
    listIds?: number[],
  ): Promise<boolean> {
    if (!this.apiKey) {
      this.logger.warn("BREVO_API_KEY not set — skipping contact sync");
      return false;
    }
    try {
      const res = await fetch(`${BREVO_API}/contacts`, {
        method: "POST",
        headers: {
          "api-key": this.apiKey,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          email,
          attributes,
          listIds: listIds ?? this.defaultListIds,
          updateEnabled: true,
        }),
      });
      if (!res.ok && res.status !== 204) {
        this.logger.error(`Brevo subscribe failed: ${res.status} ${await res.text()}`);
        return false;
      }
      return true;
    } catch (err) {
      this.logger.error(`Brevo subscribe error: ${String(err)}`);
      return false;
    }
  }

  private get defaultListIds(): number[] {
    const raw = this.config.get<string>("BREVO_LIST_ID");
    if (!raw) return [];
    return raw
      .split(",")
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isFinite(n));
  }

  async sendDonationReceipt(input: {
    to: string;
    donorName: string;
    amount: string;
    currency: string;
    reference: string;
    campaignName?: string | null;
  }) {
    const campaignLine = input.campaignName
      ? `<p>Campaign: <strong>${input.campaignName}</strong></p>`
      : "";
    return this.sendEmail({
      to: input.to,
      subject: `Thank you for your donation — ${input.reference}`,
      html: `
        <div style="font-family: sans-serif; max-width: 560px; margin: 0 auto;">
          <h2 style="color: #1a3a2a;">Thank you, ${input.donorName}!</h2>
          <p>Your donation to Dream Big for Children has been received.</p>
          <table style="border-collapse: collapse; margin: 16px 0;">
            <tr><td style="padding: 4px 12px 4px 0; color: #555;">Reference</td><td><strong>${input.reference}</strong></td></tr>
            <tr><td style="padding: 4px 12px 4px 0; color: #555;">Amount</td><td><strong>${input.amount} ${input.currency}</strong></td></tr>
            ${campaignLine}
          </table>
          <p>Every gift helps children in Bo District learn, stay safe, and thrive.</p>
          <p>With gratitude,<br/>The Dream Big for Children team</p>
        </div>`,
    });
  }
}
