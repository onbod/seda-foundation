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
import { newsSchema } from "@dbc/validation";
import type { NewsInput } from "@dbc/validation";
import { NewsService } from "./news.service";
import { Public, CurrentUser, Roles, type AuthUser } from "../../common/decorators";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../common/guards/roles.guard";
import { ZodValidationPipe } from "../../common/pipes/zod-validation.pipe";

const CONTENT_ROLES = ["SUPER_ADMIN", "ADMIN", "EDITOR", "AUTHOR"] as const;

@ApiTags("news")
@Controller("news")
export class NewsController {
  constructor(private news: NewsService) {}

  @Public()
  @Get()
  publicList(
    @Query("page") page?: string,
    @Query("pageSize") pageSize?: string,
    @Query("search") search?: string,
    @Query("categoryId") categoryId?: string,
    @Query("featured") featured?: string,
    @Query("category") category?: string,
    @Query("sort") sort?: string,
  ) {
    return this.news.list({
      page: Math.max(1, Number(page) || 1),
      pageSize: Math.min(50, Math.max(1, Number(pageSize) || 12)),
      search: search?.trim() || undefined,
      categoryId,
      categorySlug: category || undefined,
      isFeatured: featured === "true" ? true : undefined,
      publicOnly: true,
      sort: sort === "oldest" ? "oldest" : "newest",
    });
  }

  /** Public list of news categories, for filters and labels on the website. */
  @Public()
  @Get("categories")
  publicCategories() {
    return this.news.listCategories();
  }

  @Public()
  @Get("by-slug/:slug")
  publicGetBySlug(@Param("slug") slug: string) {
    return this.news.getBySlug(slug, true);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...CONTENT_ROLES)
  @Get("admin/all")
  adminList(
    @Query("page") page?: string,
    @Query("pageSize") pageSize?: string,
    @Query("status") status?: string,
    @Query("search") search?: string,
    @Query("categoryId") categoryId?: string,
    @Query("featured") featured?: string,
  ) {
    return this.news.list({
      page: Math.max(1, Number(page) || 1),
      pageSize: Math.min(100, Math.max(1, Number(pageSize) || 20)),
      status,
      search,
      categoryId,
      isFeatured: featured === "true" ? true : featured === "false" ? false : undefined,
    });
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...CONTENT_ROLES)
  @Get("admin/categories")
  categories() {
    return this.news.listCategories();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...CONTENT_ROLES)
  @Post("admin/categories")
  createCategory(@Body() body: { name: string; slug?: string }) {
    return this.news.createCategory(body);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...CONTENT_ROLES)
  @Get(":id")
  getById(@Param("id", ParseUUIDPipe) id: string) {
    return this.news.getById(id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...CONTENT_ROLES)
  @Post()
  create(
    @Body(new ZodValidationPipe(newsSchema)) body: NewsInput,
    @CurrentUser() actor: AuthUser,
  ) {
    return this.news.create(body, actor.id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...CONTENT_ROLES)
  @Patch(":id")
  update(
    @Param("id", ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(newsSchema.partial())) body: Partial<NewsInput>,
    @CurrentUser() actor: AuthUser,
  ) {
    return this.news.update(id, body, actor.id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...CONTENT_ROLES)
  @Delete(":id")
  remove(@Param("id", ParseUUIDPipe) id: string, @CurrentUser() actor: AuthUser) {
    return this.news.remove(id, actor.id);
  }
}
