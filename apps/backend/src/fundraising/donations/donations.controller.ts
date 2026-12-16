import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, Query, UseGuards } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { donationQuerySchema, donationRecordSchema, donationUpdateSchema } from "@dbc/validation";
import type { DonationQueryInput, DonationRecordInput } from "@dbc/validation";
import { DonationsService } from "./donations.service";
import { CurrentUser, Roles, type AuthUser } from "../../common/decorators";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../common/guards/roles.guard";
import { ZodValidationPipe } from "../../common/pipes/zod-validation.pipe";

/** Staff who handle donations; deleting a record is for administrators only. */
const FINANCE = ["SUPER_ADMIN", "ADMIN", "STAFF"] as const;


@ApiTags("donations")
@Controller("donations")
export class DonationsController {
  constructor(private donations: DonationsService) {}

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...FINANCE)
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
      source: query.source,
      paymentMethod: query.paymentMethod,
      focusArea: query.focusArea,
      order: "desc",
    });
    return this.donations.list(parsed as DonationQueryInput);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...FINANCE)
  @Get("stats")
  stats() {
    return this.donations.stats();
  }

  /** Records a gift received outside the website (mobile money, bank, cash). */
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...FINANCE)
  @Post()
  record(@Body(new ZodValidationPipe(donationRecordSchema)) body: DonationRecordInput, @CurrentUser() actor: AuthUser) {
    return this.donations.record(body, actor.id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...FINANCE)
  @Get(":id")
  getById(@Param("id", ParseUUIDPipe) id: string) {
    return this.donations.getById(id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...FINANCE)
  @Patch(":id")
  update(
    @Param("id", ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(donationUpdateSchema)) body: Partial<DonationRecordInput>,
    @CurrentUser() actor: AuthUser,
  ) {
    return this.donations.update(id, body, actor.id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("SUPER_ADMIN", "ADMIN")
  @Delete(":id")
  remove(@Param("id", ParseUUIDPipe) id: string, @CurrentUser() actor: AuthUser) {
    return this.donations.remove(id, actor.id);
  }
}
