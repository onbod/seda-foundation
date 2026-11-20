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
import { mediaSchema } from "@dbc/validation";
import type { MediaInput } from "@dbc/validation";
import { MediaService } from "./media.service";
import { CurrentUser, Roles, type AuthUser } from "../common/decorators";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { RolesGuard } from "../common/guards/roles.guard";
import { ZodValidationPipe } from "../common/pipes/zod-validation.pipe";

@ApiTags("media")
@Controller("media")
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles("SUPER_ADMIN", "ADMIN", "EDITOR", "AUTHOR")
export class MediaController {
  constructor(private media: MediaService) {}

  @Get()
  list(
    @Query("page") page?: string,
    @Query("pageSize") pageSize?: string,
    @Query("search") search?: string,
    @Query("folderId") folderId?: string,
  ) {
    return this.media.list({
      page: Math.max(1, Number(page) || 1),
      pageSize: Math.min(100, Math.max(1, Number(pageSize) || 24)),
      search,
      folderId,
    });
  }

  @Get("folders")
  folders() {
    return this.media.folders();
  }

  @Post("folders")
  createFolder(@Body() body: { name: string; parentId?: string | null }) {
    return this.media.createFolder(body);
  }

  @Post("presign")
  presign(
    @Body()
    body: {
      filename: string;
      mimeType: string;
      folderId?: string | null;
      sizeBytes?: number;
    },
  ) {
    return this.media.presignUpload(body);
  }

  @Post("register")
  register(
    @Body()
    body: {
      storageKey: string;
      filename: string;
      originalName: string;
      mimeType: string;
      sizeBytes: number;
      folderId?: string | null;
    },
    @CurrentUser() user: AuthUser,
  ) {
    return this.media.registerUpload(body, user.id);
  }

  @Patch(":id")
  update(
    @Param("id", ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(mediaSchema)) body: MediaInput,
    @CurrentUser() user: AuthUser,
  ) {
    return this.media.update(id, body, user.id);
  }

  @Delete(":id")
  remove(@Param("id", ParseUUIDPipe) id: string, @CurrentUser() user: AuthUser) {
    return this.media.remove(id, user.id);
  }
}
