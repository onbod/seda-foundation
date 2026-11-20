import {
  Body,
  Controller,
  Get,
  Put,
  UseGuards,
} from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { siteSettingsSchema } from "@dbc/validation";
import type { SiteSettingsInput } from "@dbc/validation";
import { SettingsService } from "./settings.service";
import { Public, CurrentUser, Roles, type AuthUser } from "../common/decorators";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { RolesGuard } from "../common/guards/roles.guard";
import { ZodValidationPipe } from "../common/pipes/zod-validation.pipe";

@ApiTags("settings")
@Controller("settings")
export class SettingsController {
  constructor(private settings: SettingsService) {}

  /** Public site settings — safe subset for the frontend. */
  @Public()
  @Get("public")
  publicGet() {
    return this.settings.get();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("SUPER_ADMIN", "ADMIN")
  @Get()
  get() {
    return this.settings.get();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("SUPER_ADMIN", "ADMIN")
  @Put()
  update(
    @Body(new ZodValidationPipe(siteSettingsSchema.partial())) body: Partial<SiteSettingsInput>,
    @CurrentUser() actor: AuthUser,
  ) {
    return this.settings.update(body, actor.id);
  }
}
