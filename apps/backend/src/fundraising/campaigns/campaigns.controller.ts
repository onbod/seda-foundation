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
import { campaignSchema, campaignUpdateSchema } from "@dbc/validation";
import type { CampaignInput, CampaignUpdateInput } from "@dbc/validation";
import { CampaignsService } from "./campaigns.service";
import { Public, CurrentUser, Roles, type AuthUser } from "../../common/decorators";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../common/guards/roles.guard";
import { ZodValidationPipe } from "../../common/pipes/zod-validation.pipe";

const MANAGE_ROLES = ["SUPER_ADMIN", "ADMIN", "EDITOR"] as const;
const FINANCE_ROLES = ["SUPER_ADMIN", "ADMIN", "FINANCE"] as const;

@ApiTags("campaigns")
@Controller("campaigns")
export class CampaignsController {
  constructor(private campaigns: CampaignsService) {}

  // ─── Public ──────────────────────────────────────────────────────────────

  @Public()
  @Get()
  publicList(@Query("page") page?: string, @Query("pageSize") pageSize?: string) {
    return this.campaigns.list({
      page: Math.max(1, Number(page) || 1),
      pageSize: Math.min(50, Math.max(1, Number(pageSize) || 12)),
      publicOnly: true,
    });
  }

  @Public()
  @Get("by-slug/:slug")
  publicGetBySlug(@Param("slug") slug: string) {
    return this.campaigns.getBySlug(slug, true);
  }

  // ─── Admin ───────────────────────────────────────────────────────────────

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...MANAGE_ROLES)
  @Get("admin/all")
  adminList(
    @Query("page") page?: string,
    @Query("pageSize") pageSize?: string,
    @Query("status") status?: string,
    @Query("search") search?: string,
  ) {
    return this.campaigns.list({
      page: Math.max(1, Number(page) || 1),
      pageSize: Math.min(100, Math.max(1, Number(pageSize) || 20)),
      status,
      search,
    });
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...FINANCE_ROLES, "EDITOR")
  @Get(":id")
  getById(@Param("id", ParseUUIDPipe) id: string) {
    return this.campaigns.getById(id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...MANAGE_ROLES)
  @Post()
  create(
    @Body(new ZodValidationPipe(campaignSchema)) body: CampaignInput,
    @CurrentUser() actor: AuthUser,
  ) {
    return this.campaigns.create(body, actor.id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...MANAGE_ROLES)
  @Patch(":id")
  update(
    @Param("id", ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(campaignSchema.partial())) body: Partial<CampaignInput>,
    @CurrentUser() actor: AuthUser,
  ) {
    return this.campaigns.update(id, body, actor.id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...MANAGE_ROLES)
  @Post(":id/status")
  setStatus(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() body: { status: string },
    @CurrentUser() actor: AuthUser,
  ) {
    return this.campaigns.setStatus(id, body.status, actor.id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...MANAGE_ROLES)
  @Delete(":id")
  remove(@Param("id", ParseUUIDPipe) id: string, @CurrentUser() actor: AuthUser) {
    return this.campaigns.remove(id, actor.id);
  }

  // ─── Updates ─────────────────────────────────────────────────────────────

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...MANAGE_ROLES)
  @Post(":id/updates")
  addUpdate(
    @Param("id", ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(campaignUpdateSchema)) body: CampaignUpdateInput,
    @CurrentUser() actor: AuthUser,
  ) {
    return this.campaigns.addUpdate(id, body, actor.id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...MANAGE_ROLES)
  @Delete("updates/:updateId")
  deleteUpdate(@Param("updateId", ParseUUIDPipe) updateId: string, @CurrentUser() actor: AuthUser) {
    return this.campaigns.deleteUpdate(updateId, actor.id);
  }
}
