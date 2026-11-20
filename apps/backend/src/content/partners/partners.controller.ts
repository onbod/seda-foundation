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
import { partnerSchema } from "@dbc/validation";
import type { PartnerInput } from "@dbc/validation";
import { PartnersService } from "./partners.service";
import { Public, CurrentUser, Roles, type AuthUser } from "../../common/decorators";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../common/guards/roles.guard";
import { ZodValidationPipe } from "../../common/pipes/zod-validation.pipe";

const MANAGE_ROLES = ["SUPER_ADMIN", "ADMIN", "EDITOR"] as const;

@ApiTags("partners")
@Controller("partners")
export class PartnersController {
  constructor(private partners: PartnersService) {}

  @Public()
  @Get()
  publicList(@Query("page") page?: string, @Query("pageSize") pageSize?: string) {
    return this.partners.list({
      page: Math.max(1, Number(page) || 1),
      pageSize: Math.min(100, Math.max(1, Number(pageSize) || 100)),
      activeOnly: true,
    });
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...MANAGE_ROLES)
  @Get("admin/all")
  adminList(@Query("page") page?: string, @Query("pageSize") pageSize?: string, @Query("search") search?: string) {
    return this.partners.list({
      page: Math.max(1, Number(page) || 1),
      pageSize: Math.min(100, Math.max(1, Number(pageSize) || 50)),
      search,
    });
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...MANAGE_ROLES)
  @Get(":id")
  getById(@Param("id", ParseUUIDPipe) id: string) {
    return this.partners.getById(id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...MANAGE_ROLES)
  @Post()
  create(
    @Body(new ZodValidationPipe(partnerSchema)) body: PartnerInput,
    @CurrentUser() actor: AuthUser,
  ) {
    return this.partners.create(body, actor.id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...MANAGE_ROLES)
  @Patch(":id")
  update(
    @Param("id", ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(partnerSchema.partial())) body: Partial<PartnerInput>,
    @CurrentUser() actor: AuthUser,
  ) {
    return this.partners.update(id, body, actor.id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...MANAGE_ROLES)
  @Delete(":id")
  remove(@Param("id", ParseUUIDPipe) id: string, @CurrentUser() actor: AuthUser) {
    return this.partners.remove(id, actor.id);
  }
}
