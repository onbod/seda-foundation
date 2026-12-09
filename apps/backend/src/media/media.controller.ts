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
  BadRequestException,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { ApiTags } from "@nestjs/swagger";
import { mediaSchema } from "@dbc/validation";
import type { MediaInput } from "@dbc/validation";
import { MediaService } from "./media.service";
import { MAX_UPLOAD_BYTES } from "./media-storage";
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

  /**
   * Upload one image (multipart/form-data, field "file"), with optional
   * "altText", "caption" and "folderId" fields.
   */
  @Post("upload")
  @UseInterceptors(
    FileInterceptor("file", {
      // No storage option: multer keeps the file in memory (file.buffer).
      // Oversized files fail with 413, reported as "Images must be 10 MB or smaller".
      limits: { fileSize: MAX_UPLOAD_BYTES, files: 1 },
    }),
  )
  async upload(
    @UploadedFile() upload: Express.Multer.File | undefined,
    @Body() fields: Record<string, string | undefined>,
    @CurrentUser() user: AuthUser,
  ) {
    if (!upload) throw new BadRequestException("No file was uploaded");
    return this.media.upload(
      { buffer: upload.buffer, mimeType: upload.mimetype, originalName: upload.originalname },
      { altText: fields.altText, caption: fields.caption, folderId: fields.folderId || null },
      user.id,
    );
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
