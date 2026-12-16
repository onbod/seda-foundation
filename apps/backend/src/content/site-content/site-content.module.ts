import { Module } from "@nestjs/common";
import { BoardMembersController, GalleryPhotosController, HeroSlidesController } from "./site-content.controllers";
import { BoardMembersService, GalleryPhotosService, HeroSlidesService } from "./site-content.services";
import { GalleryAlbumsController, GalleryAlbumsService } from "./gallery-albums";

/** Website content edited in the CMS: board members, gallery photos and hero slides. */
@Module({
  controllers: [BoardMembersController, GalleryPhotosController, HeroSlidesController, GalleryAlbumsController],
  providers: [BoardMembersService, GalleryPhotosService, HeroSlidesService, GalleryAlbumsService],
})
export class SiteContentModule {}
