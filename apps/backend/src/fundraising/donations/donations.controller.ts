import { Controller, Get, Param, ParseUUIDPipe, Query, UseGuards } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { donationQuerySchema } from "@dbc/validation";
import type { DonationQueryInput } from "@dbc/validation";
import { DonationsService } from "./donations.service";
import { Roles } from "../../common/decorators";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../common/guards/roles.guard";

@ApiTags("donations")
@Controller("donations")
export class DonationsController {
  constructor(private donations: DonationsService) {}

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
