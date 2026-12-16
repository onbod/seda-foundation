import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

const BREVO_API = "https://api.brevo.com/v3";

export interface SendEmailInput {
  to: string | string[];
  subject: string;
  html: string;
  replyTo?: string;
}

/**
 * The parts of fetch's Response used here. Declared locally because some build
 * type-checkers (e.g. Vercel's) don't resolve the global Response type fully.
 */
type FetchResult = { ok: boolean; status: number; text(): Promise<string> };

@Injectable()
export class BrevoService {
  private readonly logger = new Logger(BrevoService.name);

  constructor(private config: ConfigService) {}

  private get apiKey(): string | undefined {
    return this.config.get<string>("BREVO_API_KEY");
  }

  private get from() {
    return {
      email: this.config.get<string>("BREVO_FROM_EMAIL") ?? "noreply@sedaafricafoundation.org",
      name: this.config.get<string>("BREVO_FROM_NAME") ?? "SEDA Foundation",
    };
  }

  async sendEmail(input: SendEmailInput): Promise<boolean> {
    if (!this.apiKey) {
      this.logger.warn("BREVO_API_KEY not set — skipping email send");
      return false;
    }
    try {
      const res = (await fetch(`${BREVO_API}/smtp/email`, {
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
      })) as unknown as FetchResult;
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
      const res = (await fetch(`${BREVO_API}/contacts`, {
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
      })) as unknown as FetchResult;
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
}
