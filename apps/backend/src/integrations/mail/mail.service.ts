import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { createTransport, type Transporter } from "nodemailer";

/** The organisation's address: emails are sent from it and enquiries delivered to it by default. */
export const ORG_EMAIL = "info@sedaafricafoundation.org";

export interface SendEmailInput {
  to: string | string[];
  subject: string;
  html: string;
  replyTo?: string;
}

/**
 * Sends email over SMTP with Nodemailer, through the mail server that hosts
 * the organisation's mailbox (Hostinger for sedaafricafoundation.org), signed
 * in as that mailbox. No third-party email service is involved.
 *
 * Settings (only SMTP_PASSWORD is required):
 *   SMTP_PASSWORD   the mailbox's password
 *   SMTP_USER       mailbox to sign in as          (default info@sedaafricafoundation.org)
 *   SMTP_HOST       mail server                     (default smtp.hostinger.com)
 *   SMTP_PORT       465 (SSL, default) or 587 (STARTTLS)
 *   MAIL_FROM       sender address                  (default: SMTP_USER)
 *   MAIL_FROM_NAME  sender name                     (default "SEDA Foundation")
 *
 * Without SMTP_PASSWORD nothing is sent and a warning is logged, so local
 * development works without mail settings.
 */
@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private transporter: Transporter | null = null;

  constructor(private config: ConfigService) {}

  private setting(key: string): string | undefined {
    return this.config.get<string>(key) || undefined;
  }

  get configured(): boolean {
    return Boolean(this.setting("SMTP_PASSWORD"));
  }

  get user(): string {
    return this.setting("SMTP_USER") ?? ORG_EMAIL;
  }

  get fromAddress(): string {
    return this.setting("MAIL_FROM") ?? this.user;
  }

  private transport(): Transporter {
    if (!this.transporter) {
      const port = Number(this.setting("SMTP_PORT") ?? 465);
      this.transporter = createTransport({
        host: this.setting("SMTP_HOST") ?? "smtp.hostinger.com",
        port,
        secure: port === 465,
        auth: { user: this.user, pass: this.setting("SMTP_PASSWORD") },
        connectionTimeout: 15_000,
        greetingTimeout: 15_000,
        socketTimeout: 30_000,
      });
    }
    return this.transporter;
  }

  async sendEmail(input: SendEmailInput): Promise<boolean> {
    if (!this.configured) {
      this.logger.warn("SMTP_PASSWORD not set: email not sent");
      return false;
    }
    try {
      await this.transport().sendMail({
        from: { name: this.setting("MAIL_FROM_NAME") ?? "SEDA Foundation", address: this.fromAddress },
        to: input.to,
        subject: input.subject,
        html: input.html,
        replyTo: input.replyTo,
      });
      return true;
    } catch (err) {
      this.logger.error(`Email send failed: ${err instanceof Error ? err.message : String(err)}`);
      return false;
    }
  }
}
