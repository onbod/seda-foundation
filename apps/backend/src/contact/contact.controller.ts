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
import { z } from "zod";
import { Throttle } from "@nestjs/throttler";
import { contactSchema, messageReplySchema, messageUpdateSchema, MESSAGE_STATUSES } from "@dbc/validation";
import type { ContactInput, MessageReplyInput, MessageUpdateInput } from "@dbc/validation";
import { ContactService, type MessageFolder } from "./contact.service";
import { CurrentUser, Public, Roles, type AuthUser } from "../common/decorators";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { RolesGuard } from "../common/guards/roles.guard";
import { ZodValidationPipe } from "../common/pipes/zod-validation.pipe";

const READERS = ["SUPER_ADMIN", "ADMIN", "STAFF"] as const;

/** A new email written in the CMS: up to 20 recipients. */
const composeSchema = z.object({
  to: z.array(z.string().trim().toLowerCase().email()).min(1).max(20),
  subject: z.string().trim().min(1).max(300),
  body: z.string().trim().min(1).max(20_000),
  replyTo: z.string().trim().email().optional(),
});
type ComposeInput = z.infer<typeof composeSchema>;
const FOLDERS: MessageFolder[] = ["all", "unread", "read", "replied", "archived"];
const date = (v?: string) => (v && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : undefined);

@ApiTags("contact")
@Controller("contact")
export class ContactController {
  constructor(private contact: ContactService) {}

  @Public()
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post()
  submit(@Body(new ZodValidationPipe(contactSchema)) body: ContactInput) {
    return this.contact.submit(body);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...READERS)
  @Get("messages")
  list(
    @Query("page") page?: string,
    @Query("pageSize") pageSize?: string,
    @Query("folder") folder?: string,
    @Query("status") status?: string,
    @Query("type") type?: string,
    @Query("search") search?: string,
    @Query("from") from?: string,
    @Query("to") to?: string,
  ) {
    return this.contact.list({
      page: Math.max(1, Number(page) || 1),
      pageSize: Math.min(100, Math.max(1, Number(pageSize) || 20)),
      folder: FOLDERS.includes(folder as MessageFolder) ? (folder as MessageFolder) : undefined,
      status: (MESSAGE_STATUSES as readonly string[]).includes(status ?? "") ? status : undefined,
      type: type === "donation" ? "donation" : undefined,
      search: search?.trim().slice(0, 100) || undefined,
      from: date(from),
      to: date(to),
    });
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...READERS)
  @Get("messages/counts")
  counts(@Query("type") type?: string) {
    return this.contact.counts(type === "donation" ? "donation" : undefined);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...READERS)
  @Get("messages/:id")
  get(@Param("id", ParseUUIDPipe) id: string) {
    return this.contact.get(id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...READERS)
  @Patch("messages/:id")
  update(
    @Param("id", ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(messageUpdateSchema)) body: MessageUpdateInput,
    @CurrentUser() actor: AuthUser,
  ) {
    return this.contact.update(id, body, actor.id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...READERS)
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @Post("compose")
  compose(@Body(new ZodValidationPipe(composeSchema)) body: ComposeInput, @CurrentUser() actor: AuthUser) {
    return this.contact.compose(body, actor.id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...READERS)
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @Post("messages/:id/reply")
  reply(
    @Param("id", ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(messageReplySchema)) body: MessageReplyInput,
    @CurrentUser() actor: AuthUser,
  ) {
    return this.contact.reply(id, body, actor.id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("SUPER_ADMIN", "ADMIN")
  @Delete("messages/:id")
  remove(@Param("id", ParseUUIDPipe) id: string, @CurrentUser() actor: AuthUser) {
    return this.contact.remove(id, actor.id);
  }

  /** Older CMS screens: { "isRead": false } marks the message unread again. */
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...READERS)
  @Patch("messages/:id/read")
  markRead(@Param("id", ParseUUIDPipe) id: string, @Body() body: { isRead?: unknown }, @CurrentUser() actor: AuthUser) {
    return this.contact.markRead(id, body?.isRead !== false, actor.id);
  }
}
