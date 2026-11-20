import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { impactMetricSchema } from "@dbc/validation";
import type { ImpactMetricInput } from "@dbc/validation";
import { ImpactMetricsService } from "./impact-metrics.service";
import { Public, CurrentUser, Roles, type AuthUser } from "../common/decorators";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { RolesGuard } from "../common/guards/roles.guard";
import { ZodValidationPipe } from "../common/pipes/zod-validation.pipe";

@ApiTags("impact-metrics")
@Controller("impact-metrics")
export class ImpactMetricsController {
  constructor(private metrics: ImpactMetricsService) {}

  @Public()
  @Get()
  publicList() {
    return this.metrics.list(true);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("SUPER_ADMIN", "ADMIN", "EDITOR")
  @Get("admin/all")
  adminList() {
    return this.metrics.list(false);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("SUPER_ADMIN", "ADMIN", "EDITOR")
  @Post()
  create(
    @Body(new ZodValidationPipe(impactMetricSchema)) body: ImpactMetricInput,
    @CurrentUser() actor: AuthUser,
  ) {
    return this.metrics.create(body, actor.id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("SUPER_ADMIN", "ADMIN", "EDITOR")
  @Patch(":id")
  update(
    @Param("id", ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(impactMetricSchema.partial())) body: Partial<ImpactMetricInput>,
    @CurrentUser() actor: AuthUser,
  ) {
    return this.metrics.update(id, body, actor.id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("SUPER_ADMIN", "ADMIN")
  @Delete(":id")
  remove(@Param("id", ParseUUIDPipe) id: string, @CurrentUser() actor: AuthUser) {
    return this.metrics.remove(id, actor.id);
  }
}
