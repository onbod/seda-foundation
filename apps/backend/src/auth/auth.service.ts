import { normalizeRoles } from "../common/roles";
import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
  Inject,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { ConfigService } from "@nestjs/config";
import { eq, and, gt, isNull } from "drizzle-orm";
import * as bcrypt from "bcryptjs";
import { randomBytes, randomUUID } from "crypto";
import {
  users,
  userRoles,
  roles,
  refreshTokens,
} from "@dbc/database/schema";
import type { Database } from "@dbc/database";
import { DB } from "../database/database.module";
import { escapeHtml, hashToken } from "../common/utils";

const INVALID_LOGIN = "Incorrect email or password";
/** bcrypt hash of a random string, compared against when an email is unknown. */
const DUMMY_HASH = "$2a$12$Kdv.TtIQpPq3q6yqx4UWz.PxlKz5PopFaXd/6tQ0JWZIt4dIZjMvq";
import type { UserRole, LoginResponse, UserDto } from "@dbc/types";
import { MailService } from "../integrations/mail/mail.service";

const MAX_FAILED_ATTEMPTS = 5;
const LOCK_MINUTES = 15;

@Injectable()
export class AuthService {
  constructor(
    @Inject(DB) private db: Database,
    private jwt: JwtService,
    private config: ConfigService,
    private mail: MailService,
  ) {}

  private async loadUserRoles(userId: string): Promise<UserRole[]> {
    const rows = await this.db
      .select({ name: roles.name })
      .from(userRoles)
      .innerJoin(roles, eq(userRoles.roleId, roles.id))
      .where(eq(userRoles.userId, userId));
    return normalizeRoles(rows.map((r) => r.name));
  }

  private toDto(u: typeof users.$inferSelect, userRolesList: UserRole[]): UserDto {
    return {
      id: u.id,
      email: u.email,
      name: u.name,
      avatarUrl: null,
      roles: userRolesList,
      isActive: u.isActive,
      lastLoginAt: u.lastLoginAt?.toISOString() ?? null,
      createdAt: u.createdAt.toISOString(),
    };
  }

  async login(email: string, password: string): Promise<LoginResponse> {
    const [user] = await this.db
      .select()
      .from(users)
      .where(eq(users.email, email.toLowerCase().trim()))
      .limit(1);

    // One generic message for every failure that could otherwise reveal
    // whether an email has an account. Unknown emails still run a bcrypt
    // comparison so they take as long as known ones.
    if (!user) {
      await bcrypt.compare(password, DUMMY_HASH);
      throw new UnauthorizedException(INVALID_LOGIN);
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    const locked = Boolean(user.lockedUntil && user.lockedUntil > new Date());

    // Lock and disabled states are only explained to someone who knows the password.
    if (locked) {
      if (!valid) throw new UnauthorizedException(INVALID_LOGIN);
      throw new UnauthorizedException("Too many failed attempts. Please try again in a few minutes.");
    }
    if (!valid) {
      const attempts = user.failedLoginAttempts + 1;
      await this.db
        .update(users)
        .set({
          failedLoginAttempts: attempts,
          lockedUntil:
            attempts >= MAX_FAILED_ATTEMPTS
              ? new Date(Date.now() + LOCK_MINUTES * 60_000)
              : null,
        })
        .where(eq(users.id, user.id));
      throw new UnauthorizedException(INVALID_LOGIN);
    }
    if (!user.isActive) throw new UnauthorizedException("This account is disabled. Contact an administrator.");

    await this.db
      .update(users)
      .set({
        failedLoginAttempts: 0,
        lockedUntil: null,
        lastLoginAt: new Date(),
      })
      .where(eq(users.id, user.id));

    const userRolesList = await this.loadUserRoles(user.id);
    const tokens = await this.issueTokens(user.id, user.email, user.name, userRolesList);
    return { user: this.toDto(user, userRolesList), tokens };
  }

  async issueTokens(
    userId: string,
    email: string,
    name: string,
    rolesList: UserRole[],
  ): Promise<{ accessToken: string; refreshToken: string }> {
    const accessToken = await this.jwt.signAsync(
      { sub: userId, email, name, roles: rolesList, type: "access" },
      { expiresIn: this.config.get<string>("JWT_ACCESS_EXPIRES_IN") ?? "15m" },
    );

    const refreshSecret =
      this.config.get<string>("JWT_REFRESH_SECRET") ?? "dev-refresh-secret";
    const refreshToken = await this.jwt.signAsync(
      // jti makes every refresh token unique, even two issued in the same second.
      { sub: userId, email, name, roles: rolesList, type: "refresh", jti: randomUUID() },
      {
        secret: refreshSecret,
        expiresIn: this.config.get<string>("JWT_REFRESH_EXPIRES_IN") ?? "7d",
      },
    );

    await this.db.insert(refreshTokens).values({
      userId,
      tokenHash: hashToken(refreshToken),
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60_000),
    });

    return { accessToken, refreshToken };
  }

  async refresh(refreshToken: string) {
    const refreshSecret =
      this.config.get<string>("JWT_REFRESH_SECRET") ?? "dev-refresh-secret";
    let payload: { sub: string; type: string };
    try {
      payload = await this.jwt.verifyAsync(refreshToken, {
        secret: refreshSecret,
      });
    } catch {
      throw new UnauthorizedException("Invalid refresh token");
    }
    if (payload.type !== "refresh") {
      throw new UnauthorizedException("Invalid token type");
    }

    const [stored] = await this.db
      .select()
      .from(refreshTokens)
      .where(
        and(
          eq(refreshTokens.tokenHash, hashToken(refreshToken)),
          isNull(refreshTokens.revokedAt),
          gt(refreshTokens.expiresAt, new Date()),
        ),
      )
      .limit(1);
    if (!stored) throw new UnauthorizedException("Refresh token revoked or expired");

    // Rotate: revoke old token
    await this.db
      .update(refreshTokens)
      .set({ revokedAt: new Date() })
      .where(eq(refreshTokens.id, stored.id));

    const [user] = await this.db.select().from(users).where(eq(users.id, payload.sub)).limit(1);
    if (!user || !user.isActive) throw new UnauthorizedException("User not found");

    const rolesList = await this.loadUserRoles(user.id);
    const tokens = await this.issueTokens(user.id, user.email, user.name, rolesList);
    return { user: this.toDto(user, rolesList), tokens };
  }

  async logout(refreshToken: string) {
    await this.db
      .update(refreshTokens)
      .set({ revokedAt: new Date() })
      .where(eq(refreshTokens.tokenHash, hashToken(refreshToken)));
    return { success: true };
  }

  async forgotPassword(email: string) {
    const [user] = await this.db
      .select()
      .from(users)
      .where(eq(users.email, email.toLowerCase().trim()))
      .limit(1);
    // Always return success to avoid user enumeration.
    if (!user) return { success: true };

    const token = randomBytes(32).toString("hex");
    await this.db
      .update(users)
      .set({
        passwordResetToken: hashToken(token),
        passwordResetExpiresAt: new Date(Date.now() + 60 * 60_000),
      })
      .where(eq(users.id, user.id));

    // The CMS is served under /cms (its basePath), whether or not the env value includes it.
    let cmsBase = (
      process.env.NEXT_PUBLIC_CMS_URL ||
      (process.env.NODE_ENV === "production" ? "https://sedaafricafoundation.org" : "http://localhost:3001")
    ).replace(/\/+$/, "");
    if (!cmsBase.endsWith("/cms")) cmsBase += "/cms";
    const resetUrl = `${cmsBase}/reset-password?token=${token}`;
    await this.mail.sendEmail({
      to: user.email,
      subject: "Reset your SEDA Foundation CMS password",
      html: `<p>Hi ${escapeHtml(user.name)},</p><p>Reset your password: <a href="${resetUrl}">${resetUrl}</a></p><p>This link expires in 1 hour.</p>`,
    });
    return { success: true };
  }

  async resetPassword(token: string, newPassword: string) {
    const [user] = await this.db
      .select()
      .from(users)
      .where(eq(users.passwordResetToken, hashToken(token)))
      .limit(1);
    if (
      !user ||
      !user.passwordResetExpiresAt ||
      user.passwordResetExpiresAt < new Date()
    ) {
      throw new BadRequestException("Invalid or expired reset token");
    }
    const passwordHash = await bcrypt.hash(newPassword, 12);
    await this.db
      .update(users)
      .set({
        passwordHash,
        passwordResetToken: null,
        passwordResetExpiresAt: null,
      })
      .where(eq(users.id, user.id));
    return { success: true };
  }

  async resetPasswordForUser(
    userId: string,
    currentPassword: string,
    newPassword: string,
  ) {
    const [user] = await this.db.select().from(users).where(eq(users.id, userId)).limit(1);
    if (!user) throw new UnauthorizedException();
    const valid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!valid) throw new BadRequestException("Current password is incorrect");
    const passwordHash = await bcrypt.hash(newPassword, 12);
    await this.db.update(users).set({ passwordHash }).where(eq(users.id, user.id));
    return { success: true };
  }

  async me(userId: string) {
    const [user] = await this.db.select().from(users).where(eq(users.id, userId)).limit(1);
    if (!user) throw new UnauthorizedException();
    const rolesList = await this.loadUserRoles(user.id);
    return this.toDto(user, rolesList);
  }
}
