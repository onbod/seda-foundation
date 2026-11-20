import {
  Body,
  Controller,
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
import { contactSchema } from "@dbc/validation";
import type { ContactInput } from "@dbc/validation";
import { ContactService } from "./contact.service";
import { Public, Roles } from "../common/decorators";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { RolesGuard } from "../common/guards/roles.guard";
import { ZodValidationPipe } from "../common/pipes/zod-validation.pipe";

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
  @Roles("SUPER_ADMIN", "ADMIN", "EDITOR")
  @Get("messages")
  list(@Query("page") page?: string, @Query("pageSize") pageSize?: string) {
    return this.contact.list({
      page: Math.max(1, Number(page) || 1),
      pageSize: Math.min(100, Math.max(1, Number(pageSize) || 20)),
    });
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("SUPER_ADMIN", "ADMIN", "EDITOR")
  @Patch("messages/:id/read")
  markRead(@Param("id", ParseUUIDPipe) id: string) {
    return this.contact.markRead(id);
  }
}
