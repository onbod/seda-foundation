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
import { programSchema } from "@dbc/validation";
import type { ProgramInput } from "@dbc/validation";
import { ProgramsService } from "./programs.service";
import { Public, CurrentUser, Roles, type AuthUser } from "../../common/decorators";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../common/guards/roles.guard";
import { ZodValidationPipe } from "../../common/pipes/zod-validation.pipe";

const MANAGE_ROLES = ["SUPER_ADMIN", "ADMIN", "EDITOR"] as const;

@ApiTags("programs")
@Controller("programs")
export class ProgramsController {
  constructor(private programs: ProgramsService) {}

  @Public()
  @Get()
  publicList(@Query("page") page?: string, @Query("pageSize") pageSize?: string) {
    return this.programs.list({
      page: Math.max(1, Number(page) || 1),
      pageSize: Math.min(50, Math.max(1, Number(pageSize) || 50)),
      activeOnly: true,
    });
  }

  @Public()
  @Get("by-slug/:slug")
  publicGetBySlug(@Param("slug") slug: string) {
    return this.programs.getBySlug(slug);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...MANAGE_ROLES)
  @Get("admin/all")
  adminList(@Query("page") page?: string, @Query("pageSize") pageSize?: string, @Query("search") search?: string) {
    return this.programs.list({
      page: Math.max(1, Number(page) || 1),
      pageSize: Math.min(100, Math.max(1, Number(pageSize) || 50)),
      search,
    });
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...MANAGE_ROLES)
  @Get(":id")
  getById(@Param("id", ParseUUIDPipe) id: string) {
    return this.programs.getById(id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...MANAGE_ROLES)
  @Post()
  create(
    @Body(new ZodValidationPipe(programSchema)) body: ProgramInput,
    @CurrentUser() actor: AuthUser,
  ) {
    return this.programs.create(body, actor.id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...MANAGE_ROLES)
  @Patch(":id")
  update(
    @Param("id", ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(programSchema.partial())) body: Partial<ProgramInput>,
    @CurrentUser() actor: AuthUser,
  ) {
    return this.programs.update(id, body, actor.id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...MANAGE_ROLES)
  @Delete(":id")
  remove(@Param("id", ParseUUIDPipe) id: string, @CurrentUser() actor: AuthUser) {
    return this.programs.remove(id, actor.id);
  }
}
