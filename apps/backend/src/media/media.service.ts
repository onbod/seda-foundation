import { BadRequestException, Inject, Injectable, NotFoundException } from "@nestjs/common";
import { and, desc, eq, ilike, or } from "drizzle-orm";
import { media, mediaFolders } from "@dbc/database/schema";
import type { Database } from "@dbc/database";
import { DB } from "../database/database.module";
import type { MediaInput } from "@dbc/validation";
import { AuditService } from "../audit/audit.service";
import { ALLOWED_TYPES, MAX_UPLOAD_BYTES, deleteFile, imageSize, looksLike, saveFile } from "./media-storage";

@Injectable()
export class MediaService {
  constructor(
    @Inject(DB) private db: Database,
    private audit: AuditService,
  ) {}

  async list(params: { page: number; pageSize: number; search?: string; folderId?: string }) {
    const { page, pageSize, search, folderId } = params;
    const conditions = [];
    if (folderId) conditions.push(eq(media.folderId, folderId));
    if (search) {
      conditions.push(
        or(
          ilike(media.originalName, `%${search}%`),
          ilike(media.filename, `%${search}%`),
          ilike(media.altText, `%${search}%`),
        ),
      );
    }
    const where = conditions.length ? and(...conditions) : undefined;
    const [rows, countRows] = await Promise.all([
      this.db
        .select()
        .from(media)
        .where(where)
        .orderBy(desc(media.createdAt))
        .limit(pageSize)
        .offset((page - 1) * pageSize),
      this.db.select({ id: media.id }).from(media).where(where),
    ]);
    return {
      items: rows,
      total: countRows.length,
      page,
      pageSize,
      totalPages: Math.ceil(countRows.length / pageSize),
    };
  }

  async folders() {
    return this.db.select().from(mediaFolders).orderBy(mediaFolders.name);
  }

  async createFolder(input: { name: string; parentId?: string | null }) {
    const slug = input.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const [f] = await this.db
      .insert(mediaFolders)
      .values({ name: input.name, slug, parentId: input.parentId ?? null })
      .returning();
    return f;
  }

  /** Stores an uploaded image and records it in the media library. */
  async upload(
    file: { buffer: Buffer; mimeType: string; originalName: string },
    meta: { altText?: string | null; caption?: string | null; folderId?: string | null },
    userId?: string,
  ) {
    if (!ALLOWED_TYPES[file.mimeType]) {
      throw new BadRequestException("Only JPEG, PNG, WebP, GIF or AVIF images can be uploaded");
    }
    if (file.buffer.length === 0) throw new BadRequestException("The file is empty");
    if (file.buffer.length > MAX_UPLOAD_BYTES) throw new BadRequestException("Images must be 10 MB or smaller");
    if (!looksLike(file.buffer, file.mimeType)) throw new BadRequestException("The file is not a valid image");

    const { width, height } = imageSize(file.buffer);
    const saved = await saveFile(file.buffer, file.mimeType);
    try {
      const [row] = await this.db
        .insert(media)
        .values({
          storageKey: saved.storageKey,
          filename: saved.filename,
          originalName: file.originalName.slice(0, 300) || saved.filename,
          mimeType: file.mimeType,
          sizeBytes: file.buffer.length,
          width,
          height,
          url: saved.url,
          altText: meta.altText?.trim().slice(0, 300) || null,
          caption: meta.caption?.trim() || null,
          folderId: meta.folderId || null,
          uploadedById: userId ?? null,
        })
        .returning();
      await this.audit.log({
        userId,
        action: "media.uploaded",
        resource: "media",
        resourceId: row!.id,
        newValue: { filename: row!.originalName },
      });
      return row;
    } catch (err) {
      await deleteFile(saved.storageKey);
      throw err;
    }
  }

  async update(id: string, input: MediaInput, userId?: string) {
    const [existing] = await this.db.select().from(media).where(eq(media.id, id)).limit(1);
    if (!existing) throw new NotFoundException("Media not found");
    const [updated] = await this.db
      .update(media)
      .set({
        folderId: input.folderId !== undefined ? input.folderId : existing.folderId,
        altText: input.altText !== undefined ? input.altText : existing.altText,
        caption: input.caption !== undefined ? input.caption : existing.caption,
      })
      .where(eq(media.id, id))
      .returning();
    await this.audit.log({
      userId,
      action: "media.updated",
      resource: "media",
      resourceId: id,
    });
    return updated;
  }

  async remove(id: string, userId?: string) {
    const [existing] = await this.db.select().from(media).where(eq(media.id, id)).limit(1);
    if (!existing) throw new NotFoundException("Media not found");
    await this.db.delete(media).where(eq(media.id, id));
    await deleteFile(existing.storageKey);
    await this.audit.log({
      userId,
      action: "media.deleted",
      resource: "media",
      resourceId: id,
      oldValue: { filename: existing.originalName },
    });
    return { success: true };
  }
}
