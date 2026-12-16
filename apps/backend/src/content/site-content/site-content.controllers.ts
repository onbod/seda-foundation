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
  type Type,
} from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import type { ZodTypeAny, z } from "zod";
import { boardMemberSchema, galleryPhotoSchema, heroSlideSchema } from "@dbc/validation";
import { Public, CurrentUser, Roles, type AuthUser } from "../../common/decorators";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../common/guards/roles.guard";
import { ZodValidationPipe } from "../../common/pipes/zod-validation.pipe";
import { BoardMembersService, GalleryPhotosService, HeroSlidesService } from "./site-content.services";
import type { OrderedCollectionService } from "./ordered-collection.service";

const MANAGE_ROLES = ["SUPER_ADMIN", "ADMIN", "EDITOR"] as const;

function page(v?: string) {
  return Math.max(1, Number(v) || 1);
}
function size(v: string | undefined, fallback: number) {
  return Math.min(200, Math.max(1, Number(v) || fallback));
}

/**
 * Builds the standard controller for a CMS-managed collection:
 *   GET    /<path>            public, active rows in display order
 *   GET    /<path>/admin/all  every row (CMS)
 *   GET    /<path>/:id        one row (CMS)
 *   POST   /<path>            create (CMS)
 *   PATCH  /<path>/:id        update (CMS)
 *   DELETE /<path>/:id        delete (CMS)
 */
function collectionController<S extends ZodTypeAny>(
  path: string,
  tag: string,
  schema: S,
  serviceType: Type<OrderedCollectionService<{ id: string }, z.infer<S>>>,
) {
  const createPipe = new ZodValidationPipe(schema);
  const updatePipe = new ZodValidationPipe((schema as unknown as z.AnyZodObject).partial());

  @ApiTags(tag)
  @Controller(path)
  class CollectionController {
    constructor(public service: OrderedCollectionService<{ id: string }, z.infer<S>>) {}

    @Public()
    @Get()
    publicList(@Query("page") p?: string, @Query("pageSize") ps?: string) {
      return this.service.list({ page: page(p), pageSize: size(ps, 100), activeOnly: true });
    }

    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(...MANAGE_ROLES)
    @Get("admin/all")
    adminList(@Query("page") p?: string, @Query("pageSize") ps?: string, @Query("search") search?: string) {
      return this.service.list({ page: page(p), pageSize: size(ps, 100), search });
    }

    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(...MANAGE_ROLES)
    @Get(":id")
    getById(@Param("id", ParseUUIDPipe) id: string) {
      return this.service.getById(id);
    }

    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(...MANAGE_ROLES)
    @Post()
    create(@Body(createPipe) body: z.infer<S>, @CurrentUser() actor: AuthUser) {
      return this.service.create(body, actor.id);
    }

    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(...MANAGE_ROLES)
    @Patch(":id")
    update(
      @Param("id", ParseUUIDPipe) id: string,
      @Body(updatePipe) body: Partial<z.infer<S>>,
      @CurrentUser() actor: AuthUser,
    ) {
      return this.service.update(id, body, actor.id);
    }

    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(...MANAGE_ROLES)
    @Delete(":id")
    remove(@Param("id", ParseUUIDPipe) id: string, @CurrentUser() actor: AuthUser) {
      return this.service.remove(id, actor.id);
    }
  }

  // Nest injects by the constructor's declared type; point it at the concrete service.
  Reflect.defineMetadata("design:paramtypes", [serviceType], CollectionController);
  Object.defineProperty(CollectionController, "name", { value: `${tag.replace(/[^a-z]/gi, "")}Controller` });
  return CollectionController;
}

export const BoardMembersController = collectionController(
  "board-members",
  "board-members",
  boardMemberSchema,
  BoardMembersService as never,
);
export const GalleryPhotosController = collectionController(
  "gallery-photos",
  "gallery-photos",
  galleryPhotoSchema,
  GalleryPhotosService as never,
);
export const HeroSlidesController = collectionController(
  "hero-slides",
  "hero-slides",
  heroSlideSchema,
  HeroSlidesService as never,
);
