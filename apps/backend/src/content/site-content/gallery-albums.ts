import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  Delete,
  Get,
  Inject,
  Injectable,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { asc, eq, sql } from "drizzle-orm";
import { galleryAlbums, galleryPhotos } from "@dbc/database/schema";
import type { Database } from "@dbc/database";
import { galleryAlbumSchema, type GalleryAlbumInput } from "@dbc/validation";
import { DB } from "../../database/database.module";
import { AuditService } from "../../audit/audit.service";
import { CurrentUser, Public, Roles, type AuthUser } from "../../common/decorators";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../common/guards/roles.guard";
import { ZodValidationPipe } from "../../common/pipes/zod-validation.pipe";

const MANAGE_ROLES = ["SUPER_ADMIN", "ADMIN", "EDITOR"] as const;

/** Gallery albums. A photo belongs to the album whose name is in its `category`. */
@Injectable()
export class GalleryAlbumsService {
  constructor(
    @Inject(DB) private db: Database,
    private audit: AuditService,
  ) {}

  /** Albums in display order, with photo counts and a cover photo. */
  async list(activeOnly = false) {
    const rows = await this.db
      .select({
        id: galleryAlbums.id,
        name: galleryAlbums.name,
        description: galleryAlbums.description,
        displayOrder: galleryAlbums.displayOrder,
        createdAt: galleryAlbums.createdAt,
        updatedAt: galleryAlbums.updatedAt,
        photoCount: activeOnly
          ? sql<number>`(select count(*) from gallery_photos p where p.category = ${galleryAlbums.name} and p.is_active)::int`
          : sql<number>`(select count(*) from gallery_photos p where p.category = ${galleryAlbums.name})::int`,
        coverUrl: sql<string | null>`(select p.image_url from gallery_photos p where p.category = ${galleryAlbums.name} and p.is_active order by p.display_order, p.created_at limit 1)`,
      })
      .from(galleryAlbums)
      .orderBy(asc(galleryAlbums.displayOrder), asc(galleryAlbums.name));
    return activeOnly ? rows.filter((r) => Number(r.photoCount) > 0) : rows;
  }

  async exists(name: string) {
    const [row] = await this.db.select({ id: galleryAlbums.id }).from(galleryAlbums).where(eq(galleryAlbums.name, name)).limit(1);
    return Boolean(row);
  }

  private async byId(id: string) {
    const [row] = await this.db.select().from(galleryAlbums).where(eq(galleryAlbums.id, id)).limit(1);
    if (!row) throw new NotFoundException("Album not found");
    return row;
  }

  async create(input: GalleryAlbumInput, actorId?: string) {
    if (await this.exists(input.name)) throw new ConflictException("An album with this name already exists.");
    const [row] = await this.db
      .insert(galleryAlbums)
      .values({ name: input.name, description: input.description ?? null, displayOrder: input.displayOrder })
      .returning();
    await this.audit.log({ userId: actorId, action: "gallery_album.created", resource: "gallery_album", resourceId: row.id, newValue: { name: row.name } });
    return row;
  }

  /** Renaming an album moves its photos with it. */
  async update(id: string, input: Partial<GalleryAlbumInput>, actorId?: string) {
    const existing = await this.byId(id);
    if (input.name && input.name !== existing.name && (await this.exists(input.name))) {
      throw new ConflictException("An album with this name already exists.");
    }
    const row = await this.db.transaction(async (tx) => {
      const [updated] = await tx
        .update(galleryAlbums)
        .set({
          ...(input.name ? { name: input.name } : {}),
          ...(input.description !== undefined ? { description: input.description || null } : {}),
          ...(input.displayOrder !== undefined ? { displayOrder: input.displayOrder } : {}),
          updatedAt: new Date(),
        })
        .where(eq(galleryAlbums.id, id))
        .returning();
      if (input.name && input.name !== existing.name) {
        await tx.update(galleryPhotos).set({ category: input.name, updatedAt: new Date() }).where(eq(galleryPhotos.category, existing.name));
      }
      return updated;
    });
    await this.audit.log({ userId: actorId, action: "gallery_album.updated", resource: "gallery_album", resourceId: id, newValue: { name: row.name } });
    return row;
  }

  /** Deletes an album; its photos must be moved first, or moved to `moveTo` here. */
  async remove(id: string, moveTo: string | undefined, actorId?: string) {
    const existing = await this.byId(id);
    const [{ count }] = await this.db
      .select({ count: sql<number>`count(*)::int` })
      .from(galleryPhotos)
      .where(eq(galleryPhotos.category, existing.name));
    if (Number(count) > 0) {
      if (!moveTo) throw new BadRequestException(`This album has ${count} photo(s). Choose an album to move them to first.`);
      if (moveTo === existing.name || !(await this.exists(moveTo))) throw new BadRequestException("Choose another existing album.");
    }
    await this.db.transaction(async (tx) => {
      if (Number(count) > 0 && moveTo) {
        await tx.update(galleryPhotos).set({ category: moveTo, updatedAt: new Date() }).where(eq(galleryPhotos.category, existing.name));
      }
      await tx.delete(galleryAlbums).where(eq(galleryAlbums.id, id));
    });
    await this.audit.log({ userId: actorId, action: "gallery_album.deleted", resource: "gallery_album", resourceId: id, oldValue: { name: existing.name } });
    return { success: true };
  }
}

@ApiTags("gallery-albums")
@Controller("gallery-albums")
export class GalleryAlbumsController {
  constructor(private albums: GalleryAlbumsService) {}

  /** Albums that have published photos, for the website. */
  @Public()
  @Get()
  publicList() {
    return this.albums.list(true);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...MANAGE_ROLES)
  @Get("admin/all")
  adminList() {
    return this.albums.list(false);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...MANAGE_ROLES)
  @Post()
  create(@Body(new ZodValidationPipe(galleryAlbumSchema)) body: GalleryAlbumInput, @CurrentUser() actor: AuthUser) {
    return this.albums.create(body, actor.id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...MANAGE_ROLES)
  @Patch(":id")
  update(
    @Param("id", ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(galleryAlbumSchema.partial())) body: Partial<GalleryAlbumInput>,
    @CurrentUser() actor: AuthUser,
  ) {
    return this.albums.update(id, body, actor.id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...MANAGE_ROLES)
  @Delete(":id")
  remove(@Param("id", ParseUUIDPipe) id: string, @Query("moveTo") moveTo: string | undefined, @CurrentUser() actor: AuthUser) {
    return this.albums.remove(id, moveTo?.trim().slice(0, 50) || undefined, actor.id);
  }
}
