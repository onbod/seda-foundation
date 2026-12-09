import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, Query, UseGuards } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { Throttle } from "@nestjs/throttler";
import { pledgeQuerySchema, pledgeSchema, pledgeUpdateSchema } from "@dbc/validation";
import type { PledgeInput, PledgeQueryInput, PledgeUpdateInput } from "@dbc/validation";
import { PledgesService } from "./pledges.service";
import { Public, Roles } from "../../common/decorators";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../common/guards/roles.guard";
import { ZodValidationPipe } from "../../common/pipes/zod-validation.pipe";

@ApiTags("pledges")
@Controller("pledges")
export class PledgesController {
  constructor(private pledges: PledgesService) {}

  @Public()
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post()
  create(@Body(new ZodValidationPipe(pledgeSchema)) body: PledgeInput) {
    return this.pledges.create(body);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("SUPER_ADMIN", "ADMIN", "FINANCE")
  @Get()
  list(@Query(new ZodValidationPipe(pledgeQuerySchema)) query: PledgeQueryInput) {
    return this.pledges.list(query);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("SUPER_ADMIN", "ADMIN", "FINANCE")
  @Patch(":id")
  update(
    @Param("id", ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(pledgeUpdateSchema)) body: PledgeUpdateInput,
  ) {
    return this.pledges.update(id, body);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("SUPER_ADMIN", "ADMIN")
  @Delete(":id")
  remove(@Param("id", ParseUUIDPipe) id: string) {
    return this.pledges.remove(id);
  }
}
