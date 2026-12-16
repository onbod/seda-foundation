import { MailService } from "../integrations/mail/mail.service";
import {
  Body,
  Controller,
  Get,
  Put,
  UseGuards,
} from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { siteSettingsSchema } from "@dbc/validation";
import type { SiteSettingsInput } from "@dbc/validation";
import { SettingsService } from "./settings.service";
import { Public, CurrentUser, Roles, type AuthUser } from "../common/decorators";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { RolesGuard } from "../common/guards/roles.guard";
import { ZodValidationPipe } from "../common/pipes/zod-validation.pipe";

@ApiTags("settings")
@Controller("settings")
export class SettingsController {
  constructor(
    private settings: SettingsService,
    private mail: MailService,
  ) {}

  /** Public site settings — safe subset for the frontend. */
  @Public()
  @Get("public")
  publicGet() {
    return this.settings.getPublic();
  }

  /** Donation payment details, including unconfirmed drafts; finance staff may read them. */
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("SUPER_ADMIN", "ADMIN", "STAFF")
  @Get("donation-details")
  async donationDetails() {
    const s = await this.settings.get();
    return {
      donationDetails: s.donationDetails,
      donationSuggestedAmounts: s.donationSuggestedAmounts,
      donationCurrencies: s.donationCurrencies,
    };
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("SUPER_ADMIN", "ADMIN")
  @Get()
  async get() {
    // Whether email is set up, so the CMS can say so; the key itself is never sent.
    return {
      ...(await this.settings.get()),
      emailStatus: {
        configured: this.mail.configured,
        fromAddress: this.mail.fromAddress,
        notifyAddress: process.env.CONTACT_NOTIFY_EMAIL || this.mail.fromAddress,
      },
      security: {
        accessTokenLifetime: process.env.JWT_ACCESS_EXPIRES_IN || "15m",
        refreshTokenLifetime: process.env.JWT_REFRESH_EXPIRES_IN || "7d",
        maxFailedLogins: 5,
        lockMinutes: 15,
      },
    };
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("SUPER_ADMIN", "ADMIN")
  @Put()
  update(
    @Body(new ZodValidationPipe(siteSettingsSchema.partial())) body: Partial<SiteSettingsInput>,
    @CurrentUser() actor: AuthUser,
  ) {
    return this.settings.update(body, actor.id);
  }
}
