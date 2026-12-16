import { BadRequestException, Inject, Injectable } from "@nestjs/common";
import { boardMembers, galleryPhotos, heroSlides } from "@dbc/database/schema";
import type { Database } from "@dbc/database";
import type { BoardMemberInput, GalleryPhotoInput, HeroSlideInput } from "@dbc/validation";
import { DB } from "../../database/database.module";
import { AuditService } from "../../audit/audit.service";
import { OrderedCollectionService } from "./ordered-collection.service";
import { GalleryAlbumsService } from "./gallery-albums";

type BoardMemberRow = typeof boardMembers.$inferSelect;
type GalleryPhotoRow = typeof galleryPhotos.$inferSelect;
type HeroSlideRow = typeof heroSlides.$inferSelect;

@Injectable()
export class BoardMembersService extends OrderedCollectionService<BoardMemberRow, BoardMemberInput> {
  constructor(@Inject(DB) db: Database, audit: AuditService) {
    super(db, audit, boardMembers, "board_member", "name");
  }
}

@Injectable()
export class GalleryPhotosService extends OrderedCollectionService<GalleryPhotoRow, GalleryPhotoInput> {
  constructor(@Inject(DB) db: Database, audit: AuditService, private albums: GalleryAlbumsService) {
    super(db, audit, galleryPhotos, "gallery_photo", "alt");
  }

  private async checkAlbum(category?: string) {
    if (category !== undefined && !(await this.albums.exists(category))) {
      throw new BadRequestException(`There is no album called "${category}".`);
    }
  }

  override async create(input: GalleryPhotoInput, actorId?: string) {
    await this.checkAlbum(input.category);
    return super.create(input, actorId);
  }

  override async update(id: string, input: Partial<GalleryPhotoInput>, actorId?: string) {
    await this.checkAlbum(input.category);
    return super.update(id, input, actorId);
  }
}

@Injectable()
export class HeroSlidesService extends OrderedCollectionService<HeroSlideRow, HeroSlideInput> {
  constructor(@Inject(DB) db: Database, audit: AuditService) {
    super(db, audit, heroSlides, "hero_slide", "title");
  }
}
