import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { and, desc, eq, ilike, or } from "drizzle-orm";
import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { randomUUID } from "crypto";
import { media, mediaFolders } from "@dbc/database/schema";
import type { Database } from "@dbc/database";
import { DB } from "../database/database.module";
import type { MediaInput } from "@dbc/validation";
import { AuditService } from "../audit/audit.service";

const ALLOWED_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/svg+xml",
  "application/pdf",
]);

@Injectable()
export class MediaService {
  private s3: S3Client | null = null;

  constructor(
    @Inject(DB) private db: Database,
    private config: ConfigService,
    private audit: AuditService,
  ) {}

  private get storage() {
    if (this.s3) return this.s3;
    const endpoint = this.config.get<string>("STORAGE_ENDPOINT");
    if (!endpoint) return null;
    this.s3 = new S3Client({
      region: this.config.get<string>("STORAGE_REGION") ?? "auto",
      endpoint,
      credentials: {
        accessKeyId: this.config.get<string>("STORAGE_ACCESS_KEY") ?? "",
        secretAccessKey: this.config.get<string>("STORAGE_SECRET_KEY") ?? "",
      },
      forcePathStyle: true,
    });
    return this.s3;
  }

  private get bucket() {
    return this.config.get<string>("STORAGE_BUCKET") ?? "dbc-media";
  }

  private publicUrl(key: string) {
    const base = this.config.get<string>("STORAGE_PUBLIC_URL");
    return base ? `${base.replace(/\/$/, "")}/${key}` : key;
  }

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
      items: rows.map((r) => ({ ...r, url: this.publicUrl(r.url || r.storageKey) })),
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

  /** Presigned PUT URL for direct browser→S3 upload. */
  async presignUpload(input: {
    filename: string;
    mimeType: string;
    folderId?: string | null;
    sizeBytes?: number;
  }) {
    if (!this.storage) throw new BadRequestException("Storage not configured");
    if (!ALLOWED_MIME.has(input.mimeType)) {
      throw new BadRequestException(`File type ${input.mimeType} not allowed`);
    }
    const ext = input.filename.split(".").pop() ?? "bin";
    const key = `uploads/${new Date().getFullYear()}/${randomUUID()}.${ext}`;
    const command = new PutObjectCommand({
      Bucket: this.bucket,
      Key: key,
      ContentType: input.mimeType,
    });
    const uploadUrl = await getSignedUrl(this.storage, command, { expiresIn: 600 });
    const mediaId = randomUUID();
    return {
      mediaId,
      key,
      uploadUrl,
      publicUrl: this.publicUrl(key),
      headers: { "Content-Type": input.mimeType },
    };
  }

  /** Register an uploaded object in the media table (called after PUT). */
  async registerUpload(
    input: {
      storageKey: string;
      filename: string;
      originalName: string;
      mimeType: string;
      sizeBytes: number;
      folderId?: string | null;
    },
    userId?: string,
  ) {
    const [m] = await this.db
      .insert(media)
      .values({
        storageKey: input.storageKey,
        filename: input.filename,
        originalName: input.originalName,
        mimeType: input.mimeType,
        sizeBytes: input.sizeBytes,
        url: input.storageKey,
        folderId: input.folderId ?? null,
        uploadedById: userId ?? null,
      })
      .returning();
    await this.audit.log({
      userId,
      action: "media.uploaded",
      resource: "media",
      resourceId: m.id,
      newValue: { filename: m.originalName, size: m.sizeBytes },
    });
    return { ...m, url: this.publicUrl(m.url) };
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
    return { ...updated, url: this.publicUrl(updated.url) };
  }

  async remove(id: string, userId?: string) {
    const [existing] = await this.db.select().from(media).where(eq(media.id, id)).limit(1);
    if (!existing) throw new NotFoundException("Media not found");
    if (this.storage) {
      try {
        await this.storage.send(
          new DeleteObjectCommand({ Bucket: this.bucket, Key: existing.storageKey }),
        );
      } catch {
        // Storage deletion failure shouldn't block DB removal; log via audit.
      }
    }
    await this.db.delete(media).where(eq(media.id, id));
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
