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
import { communitySchema } from "@dbc/validation";
import type { CommunityInput } from "@dbc/validation";
import { CommunitiesService } from "./communities.service";
import { Public, CurrentUser, Roles, type AuthUser } from "../../common/decorators";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../common/guards/roles.guard";
import { ZodValidationPipe } from "../../common/pipes/zod-validation.pipe";

const MANAGE_ROLES = ["SUPER_ADMIN", "ADMIN", "EDITOR"] as const;

@ApiTags("communities")
@Controller("communities")
export class CommunitiesController {
  constructor(private communities: CommunitiesService) {}

  @Public()
  @Get()
  publicList(@Query("district") district?: string) {
    return this.communities.list({ page: 1, pageSize: 200, activeOnly: true, district });
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...MANAGE_ROLES)
  @Get("admin/all")
  adminList(@Query("page") page?: string, @Query("pageSize") pageSize?: string) {
    return this.communities.list({
      page: Math.max(1, Number(page) || 1),
      pageSize: Math.min(200, Math.max(1, Number(pageSize) || 100)),
    });
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...MANAGE_ROLES)
  @Get(":id")
  getById(@Param("id", ParseUUIDPipe) id: string) {
    return this.communities.getById(id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...MANAGE_ROLES)
  @Post()
  create(
    @Body(new ZodValidationPipe(communitySchema)) body: CommunityInput,
    @CurrentUser() actor: AuthUser,
  ) {
    return this.communities.create(body, actor.id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...MANAGE_ROLES)
  @Patch(":id")
  update(
    @Param("id", ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(communitySchema.partial())) body: Partial<CommunityInput>,
    @CurrentUser() actor: AuthUser,
  ) {
    return this.communities.update(id, body, actor.id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...MANAGE_ROLES)
  @Delete(":id")
  remove(@Param("id", ParseUUIDPipe) id: string, @CurrentUser() actor: AuthUser) {
    return this.communities.remove(id, actor.id);
  }
}
