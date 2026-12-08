import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  UseGuards,
} from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { Throttle } from "@nestjs/throttler";
import {
  dashDonationSchema,
  donationCheckoutSchema,
  donationQuerySchema,
} from "@dbc/validation";
import type {
  DashDonationInput,
  DonationCheckoutInput,
  DonationQueryInput,
} from "@dbc/validation";
import { DonationsService } from "./donations.service";
import { Public, Roles } from "../../common/decorators";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../common/guards/roles.guard";
import { ZodValidationPipe } from "../../common/pipes/zod-validation.pipe";

@ApiTags("donations")
@Controller("donations")
export class DonationsController {
  constructor(private donations: DonationsService) {}

  // ─── Public ──────────────────────────────────────────────────────────────

  /** Create a donation and return a Monime checkout URL. */
  @Public()
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @Post()
  checkout(
    @Body(new ZodValidationPipe(donationCheckoutSchema)) body: DonationCheckoutInput,
  ) {
    return this.donations.createCheckout(body);
  }

  /**
   * Start a donation from the Dash dot. Returns the order reference and
   * amount the dot passes to dash.payments.request(); the dot then calls
   * POST /payments/dash/:reference/confirm with the payment's ids.
   */
  @Public()
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @Post("dash")
  createDash(@Body(new ZodValidationPipe(dashDonationSchema)) body: DashDonationInput) {
    return this.donations.createDashDonation(body);
  }

  /** Public status check for the thank-you page — minimal exposure. */
  @Public()
  @Get("status/:reference")
  status(@Param("reference") reference: string) {
    return this.donations.publicStatus(reference);
  }

  // ─── Admin ───────────────────────────────────────────────────────────────

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("SUPER_ADMIN", "ADMIN", "FINANCE")
  @Get()
  list(@Query() query: Record<string, string>) {
    const parsed = donationQuerySchema.parse({
      page: query.page,
      pageSize: query.pageSize,
      search: query.search,
      status: query.status,
      campaignId: query.campaignId,
      currency: query.currency,
      from: query.from,
      to: query.to,
      order: "desc",
    });
    return this.donations.list(parsed as DonationQueryInput);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("SUPER_ADMIN", "ADMIN", "FINANCE")
  @Get(":id")
  getById(@Param("id", ParseUUIDPipe) id: string) {
    return this.donations.getById(id);
  }
}
