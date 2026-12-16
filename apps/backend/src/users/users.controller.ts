import { z } from "zod";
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
import { createUserSchema, setPasswordSchema, updateUserSchema } from "@dbc/validation";
import { UserRole } from "@dbc/types";
import type { CreateUserInput, SetPasswordInput, UpdateUserInput } from "@dbc/validation";
import { UsersService } from "./users.service";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { RolesGuard } from "../common/guards/roles.guard";
import { CurrentUser, Roles, type AuthUser } from "../common/decorators";
import { ZodValidationPipe } from "../common/pipes/zod-validation.pipe";

const inviteSchema = z.object({
  name: z.string().trim().min(1).max(200),
  email: z.string().trim().email().max(320),
  role: z.enum(["SUPER_ADMIN", "ADMIN", "STAFF"]),
});
type InviteInput = z.infer<typeof inviteSchema>;

@ApiTags("users")
@Controller("users")
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
  constructor(private users: UsersService) {}

  @Get()
  @Roles("SUPER_ADMIN", "ADMIN")
  list(
    @Query("page") page?: string,
    @Query("pageSize") pageSize?: string,
    @Query("search") search?: string,
    @Query("role") role?: string,
    @Query("status") status?: string,
    @CurrentUser() actor?: AuthUser,
  ) {
    return this.users.list({
      page: Math.max(1, Number(page) || 1),
      pageSize: Math.min(100, Math.max(1, Number(pageSize) || 20)),
      search: search?.trim().slice(0, 100) || undefined,
      role: (Object.values(UserRole) as string[]).includes(role ?? "") ? (role as UserRole) : undefined,
      status: status === "active" || status === "inactive" ? status : undefined,
    }, actor?.roles);
  }

  /** An administrator sets a new password for an account (e.g. after a lockout). */
  @Post(":id/password")
  @Roles("SUPER_ADMIN", "ADMIN")
  setPassword(
    @Param("id", ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(setPasswordSchema)) body: SetPasswordInput,
    @CurrentUser() actor: AuthUser,
  ) {
    return this.users.setPassword(id, body.password, actor.id, actor.roles);
  }

  /** Invite someone by email; they accept and choose their own password. */
  @Post("invite")
  @Roles("SUPER_ADMIN", "ADMIN")
  invite(@Body(new ZodValidationPipe(inviteSchema)) body: InviteInput, @CurrentUser() actor: AuthUser) {
    return this.users.invite(body, actor.id, actor.roles);
  }

  @Post(":id/resend-invite")
  @Roles("SUPER_ADMIN", "ADMIN")
  resendInvite(@Param("id", ParseUUIDPipe) id: string, @CurrentUser() actor: AuthUser) {
    return this.users.resendInvite(id, actor.id, actor.roles);
  }

  @Get(":id")
  @Roles("SUPER_ADMIN", "ADMIN")
  get(@Param("id", ParseUUIDPipe) id: string, @CurrentUser() actor: AuthUser) {
    return this.users.getById(id, actor.roles);
  }

  @Post()
  @Roles("SUPER_ADMIN", "ADMIN")
  create(
    @Body(new ZodValidationPipe(createUserSchema)) body: CreateUserInput,
    @CurrentUser() actor: AuthUser,
  ) {
    return this.users.create(body, actor.id, actor.roles);
  }

  @Patch(":id")
  @Roles("SUPER_ADMIN", "ADMIN")
  update(
    @Param("id", ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(updateUserSchema)) body: UpdateUserInput,
    @CurrentUser() actor: AuthUser,
  ) {
    return this.users.update(id, body, actor.id, actor.roles);
  }

  @Delete(":id")
  @Roles("SUPER_ADMIN", "ADMIN")
  remove(@Param("id", ParseUUIDPipe) id: string, @CurrentUser() actor: AuthUser) {
    return this.users.remove(id, actor.id, actor.roles);
  }
}
