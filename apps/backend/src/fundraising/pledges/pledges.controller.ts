import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, Query, UseGuards } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { Throttle } from "@nestjs/throttler";
import { pledgeAdminSchema, pledgeQuerySchema, pledgeSchema, pledgeUpdateSchema } from "@dbc/validation";
import type { PledgeAdminInput, PledgeInput, PledgeQueryInput, PledgeUpdateInput } from "@dbc/validation";
import { PledgesService } from "./pledges.service";
import { CurrentUser, Public, Roles, type AuthUser } from "../../common/decorators";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../common/guards/roles.guard";
import { ZodValidationPipe } from "../../common/pipes/zod-validation.pipe";

const FINANCE = ["SUPER_ADMIN", "ADMIN", "FINANCE"] as const;

@ApiTags("pledges")
@Controller("pledges")
export class PledgesController {
  constructor(private pledges: PledgesService) {}

  /** The website's public pledge form. */
  @Public()
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post()
  create(@Body(new ZodValidationPipe(pledgeSchema)) body: PledgeInput) {
    return this.pledges.create(body);
  }

  /** A pledge recorded by staff. */
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...FINANCE)
  @Post("admin")
  adminCreate(@Body(new ZodValidationPipe(pledgeAdminSchema)) body: PledgeAdminInput, @CurrentUser() actor: AuthUser) {
    return this.pledges.adminCreate(body, actor.id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...FINANCE)
  @Get()
  list(@Query(new ZodValidationPipe(pledgeQuerySchema)) query: PledgeQueryInput) {
    return this.pledges.list(query);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...FINANCE)
  @Get("stats")
  stats() {
    return this.pledges.stats();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...FINANCE)
  @Get(":id")
  get(@Param("id", ParseUUIDPipe) id: string) {
    return this.pledges.getById(id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...FINANCE)
  @Patch(":id")
  update(
    @Param("id", ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(pledgeUpdateSchema)) body: PledgeUpdateInput,
    @CurrentUser() actor: AuthUser,
  ) {
    return this.pledges.update(id, body, actor.id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("SUPER_ADMIN", "ADMIN")
  @Delete(":id")
  remove(@Param("id", ParseUUIDPipe) id: string, @CurrentUser() actor: AuthUser) {
    return this.pledges.remove(id, actor.id);
  }
}
