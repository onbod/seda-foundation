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
  Req,
  BadRequestException,
  UseGuards,
} from "@nestjs/common";
import type { FastifyRequest } from "fastify";
import type { MultipartFile } from "@fastify/multipart";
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

  /**
   * Upload one image (multipart/form-data, field "file"), with optional
   * "altText", "caption" and "folderId" fields.
   */
  @Post("upload")
  async upload(@Req() req: FastifyRequest, @CurrentUser() user: AuthUser) {
    if (!req.isMultipart()) throw new BadRequestException("Send the image as multipart/form-data");
    let file: { buffer: Buffer; mimeType: string; originalName: string } | null = null;
    const fields: Record<string, string> = {};
    for await (const part of req.parts()) {
      if (part.type === "file") {
        const f = part as MultipartFile;
        const buffer = await f.toBuffer();
        if (f.file.truncated) throw new BadRequestException("Images must be 10 MB or smaller");
        if (!file) file = { buffer, mimeType: f.mimetype, originalName: f.filename };
      } else {
        fields[part.fieldname] = String((part as { value: unknown }).value ?? "");
      }
    }
    if (!file) throw new BadRequestException("No file was uploaded");
    return this.media.upload(
      file,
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
