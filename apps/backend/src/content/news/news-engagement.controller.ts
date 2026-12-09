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
import { Throttle } from "@nestjs/throttler";
import { newsCommentModerationSchema, newsCommentSchema, newsLikeSchema } from "@dbc/validation";
import type { NewsCommentInput, NewsCommentModerationInput, NewsLikeInput } from "@dbc/validation";
import type { NewsCommentStatus } from "@dbc/types";
import { NewsEngagementService } from "./news-engagement.service";
import { CurrentUser, Public, Roles, type AuthUser } from "../../common/decorators";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../common/guards/roles.guard";
import { ZodValidationPipe } from "../../common/pipes/zod-validation.pipe";

const MODERATOR_ROLES = ["SUPER_ADMIN", "ADMIN", "EDITOR"] as const;
const STATUSES: NewsCommentStatus[] = ["PENDING", "APPROVED", "REJECTED"];
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

@ApiTags("news")
@Controller("news")
export class NewsEngagementController {
  constructor(private engagement: NewsEngagementService) {}

  // ─── Public ───────────────────────────────────────────────────────────────

  @Public()
  @Get("by-slug/:slug/engagement")
  get(@Param("slug") slug: string, @Query("visitorId") visitorId?: string) {
    return this.engagement.engagement(slug, visitorId && UUID.test(visitorId) ? visitorId : undefined);
  }

  @Public()
  @Throttle({ default: { limit: 30, ttl: 60_000 } })
  @Post("by-slug/:slug/likes")
  like(@Param("slug") slug: string, @Body(new ZodValidationPipe(newsLikeSchema)) body: NewsLikeInput) {
    return this.engagement.like(slug, body.visitorId);
  }

  @Public()
  @Throttle({ default: { limit: 30, ttl: 60_000 } })
  @Delete("by-slug/:slug/likes/:visitorId")
  unlike(@Param("slug") slug: string, @Param("visitorId", ParseUUIDPipe) visitorId: string) {
    return this.engagement.unlike(slug, visitorId);
  }

  @Public()
  @Throttle({ default: { limit: 3, ttl: 60_000 } })
  @Post("by-slug/:slug/comments")
  comment(@Param("slug") slug: string, @Body(new ZodValidationPipe(newsCommentSchema)) body: NewsCommentInput) {
    return this.engagement.comment(slug, body);
  }

  // ─── Moderation (CMS) ─────────────────────────────────────────────────────

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...MODERATOR_ROLES)
  @Get("admin/comments")
  adminList(@Query("status") status?: string, @Query("page") page?: string, @Query("pageSize") pageSize?: string) {
    return this.engagement.adminList({
      status: STATUSES.includes(status as NewsCommentStatus) ? (status as NewsCommentStatus) : undefined,
      page: Math.max(1, Number(page) || 1),
      pageSize: Math.min(100, Math.max(1, Number(pageSize) || 20)),
    });
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...MODERATOR_ROLES)
  @Patch("admin/comments/:id")
  moderate(
    @Param("id", ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(newsCommentModerationSchema)) body: NewsCommentModerationInput,
    @CurrentUser() actor: AuthUser,
  ) {
    return this.engagement.moderate(id, body, actor.id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...MODERATOR_ROLES)
  @Delete("admin/comments/:id")
  remove(@Param("id", ParseUUIDPipe) id: string, @CurrentUser() actor: AuthUser) {
    return this.engagement.remove(id, actor.id);
  }
}
