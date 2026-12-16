import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  Req,
  Res,
  UseGuards,
} from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { Throttle } from "@nestjs/throttler";
import type { Request, Response } from "express";
import {
  changePasswordSchema,
  forgotPasswordSchema,
  loginSchema,
  refreshSchema,
  resetPasswordSchema,
} from "@dbc/validation";
import { AuthService } from "./auth.service";
import { Public, CurrentUser, type AuthUser } from "../common/decorators";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { ZodValidationPipe } from "../common/pipes/zod-validation.pipe";

const ACCESS_COOKIE = "dbc_access_token";
const REFRESH_COOKIE = "dbc_refresh_token";
const isProd = process.env.NODE_ENV === "production";

@ApiTags("auth")
@Controller("auth")
export class AuthController {
  constructor(private auth: AuthService) {}

  private setCookies(reply: Response, accessToken: string, refreshToken: string) {
    reply.cookie(ACCESS_COOKIE, accessToken, {
      httpOnly: true,
      secure: isProd,
      sameSite: "lax",
      path: "/",
      // The token inside still expires after 15 minutes (JWT exp) and is renewed
      // with the refresh cookie. The cookie itself lives as long as the session, so
      // the CMS can tell on a page load that someone is signed in, instead of
      // bouncing every reload after 15 minutes through the login page.
      maxAge: 7 * 24 * 60 * 60 * 1000, // Express takes milliseconds
    });
    reply.cookie(REFRESH_COOKIE, refreshToken, {
      httpOnly: true,
      secure: isProd,
      sameSite: "lax",
      path: "/api/v1/auth",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
  }

  private clearCookies(reply: Response) {
    reply.clearCookie(ACCESS_COOKIE, { path: "/" });
    reply.clearCookie(REFRESH_COOKIE, { path: "/api/v1/auth" });
  }

  @Public()
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @Post("login")
  async login(
    @Body(new ZodValidationPipe(loginSchema)) body: { email: string; password: string },
    @Res({ passthrough: true }) reply: Response,
  ) {
    const result = await this.auth.login(body.email, body.password);
    this.setCookies(reply, result.tokens.accessToken, result.tokens.refreshToken);
    return { user: result.user };
  }

  @Public()
  @Post("refresh")
  async refresh(
    @Body(new ZodValidationPipe(refreshSchema)) body: { refreshToken: string },
    @Req() req: Request,
    @Res({ passthrough: true }) reply: Response,
  ) {
    const token =
      body.refreshToken ??
      (req.cookies?.[REFRESH_COOKIE] as string | undefined);
    const result = await this.auth.refresh(token ?? "");
    this.setCookies(reply, result.tokens.accessToken, result.tokens.refreshToken);
    return { user: result.user };
  }

  @Public()
  @Post("logout")
  async logout(
    @Body() body: { refreshToken?: string },
    @Req() req: Request,
    @Res({ passthrough: true }) reply: Response,
  ) {
    const token = body.refreshToken ?? (req.cookies?.[REFRESH_COOKIE] as string | undefined);
    if (token) await this.auth.logout(token);
    this.clearCookies(reply);
    return { success: true };
  }

  @Public()
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post("forgot-password")
  @HttpCode(200)
  forgotPassword(
    @Body(new ZodValidationPipe(forgotPasswordSchema)) body: { email: string },
  ) {
    return this.auth.forgotPassword(body.email);
  }

  @Public()
  @Post("reset-password")
  @HttpCode(200)
  resetPassword(
    @Body(new ZodValidationPipe(resetPasswordSchema))
    body: { token: string; password: string },
  ) {
    return this.auth.resetPassword(body.token, body.password);
  }

  @UseGuards(JwtAuthGuard)
  @Get("me")
  me(@CurrentUser() user: AuthUser) {
    return this.auth.me(user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Post("change-password")
  @HttpCode(200)
  async changePassword(
    @CurrentUser() user: AuthUser,
    @Body(new ZodValidationPipe(changePasswordSchema))
    body: { currentPassword: string; newPassword: string },
  ) {
    return this.auth.resetPasswordForUser(user.id, body.currentPassword, body.newPassword);
  }
}
