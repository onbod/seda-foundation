import {
  ForbiddenException,
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { and, eq, ilike, inArray, ne, or, desc, sql, type SQL } from "drizzle-orm";
import * as bcrypt from "bcryptjs";
import { users, userRoles, roles } from "@dbc/database/schema";
import type { Database } from "@dbc/database";
import { DB } from "../database/database.module";
import type { UserDto, UserRole } from "@dbc/types";
import type { CreateUserInput, UpdateUserInput } from "@dbc/validation";
import { AuditService } from "../audit/audit.service";
import { MailService } from "../integrations/mail/mail.service";
import { cmsBaseUrl, escapeHtml, hashToken } from "../common/utils";
import { randomBytes } from "crypto";
import { LEGACY_STAFF_ROLES, normalizeRoles } from "../common/roles";

/** Marks the password hash of an invited account that hasn't been accepted yet. */
const INVITE_HASH_PREFIX = "invited:";
const INVITE_DAYS = 7;

@Injectable()
export class UsersService {
  constructor(
    @Inject(DB) private db: Database,
    private audit: AuditService,
    private mail: MailService,
  ) {}

  private async rolesFor(userId: string): Promise<UserRole[]> {
    const rows = await this.db
      .select({ name: roles.name })
      .from(userRoles)
      .innerJoin(roles, eq(userRoles.roleId, roles.id))
      .where(eq(userRoles.userId, userId));
    return normalizeRoles(rows.map((r) => r.name));
  }

  private toDto(u: typeof users.$inferSelect, roleNames: UserRole[]): UserDto {
    return {
      id: u.id,
      email: u.email,
      name: u.name,
      avatarUrl: null,
      roles: roleNames,
      isActive: u.isActive,
      lastLoginAt: u.lastLoginAt?.toISOString() ?? null,
      createdAt: u.createdAt.toISOString(),
      invitePending: !u.lastLoginAt && u.passwordHash.startsWith(INVITE_HASH_PREFIX),
    };
  }

  async list(params: { page: number; pageSize: number; search?: string; role?: UserRole; status?: "active" | "inactive" }, actorRoles?: readonly string[]) {
    const { page, pageSize, search, role, status } = params;
    const conditions: SQL[] = [];
    if (search) {
      const term = `%${search.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
      conditions.push(or(ilike(users.email, term), ilike(users.name, term)) as SQL);
    }
    if (status) conditions.push(eq(users.isActive, status === "active"));
    if (role) {
      conditions.push(
        inArray(
          users.id,
          this.db
            .select({ id: userRoles.userId })
            .from(userRoles)
            .innerJoin(roles, eq(userRoles.roleId, roles.id))
            .where(role === "STAFF" ? inArray(roles.name, ["STAFF", ...LEGACY_STAFF_ROLES]) : eq(roles.name, role)),
        ),
      );
    }
    // Administrators don't see Super Admin accounts.
    if (!actorRoles?.includes("SUPER_ADMIN")) conditions.push(sql`${users.id} not in (${this.superAdminIds()})`);
    const where = conditions.length ? and(...conditions) : undefined;
    const [rows, countRows] = await Promise.all([
      this.db
        .select()
        .from(users)
        .where(where)
        .orderBy(desc(users.createdAt))
        .limit(pageSize)
        .offset((page - 1) * pageSize),
      this.db.select({ id: users.id }).from(users).where(where),
    ]);
    const items = await Promise.all(
      rows.map(async (u) => this.toDto(u, await this.rolesFor(u.id))),
    );
    return {
      items,
      total: countRows.length,
      page,
      pageSize,
      totalPages: Math.ceil(countRows.length / pageSize),
    };
  }

  async getById(id: string, actorRoles?: readonly string[]) {
    const [user] = await this.db.select().from(users).where(eq(users.id, id)).limit(1);
    if (!user) throw new NotFoundException("User not found");
    const userRolesList = await this.rolesFor(user.id);
    // Administrators don't see Super Admin accounts.
    if (!actorRoles?.includes("SUPER_ADMIN") && userRolesList.includes("SUPER_ADMIN")) throw new NotFoundException("User not found");
    return this.toDto(user, userRolesList);
  }

  /** Ids of accounts holding the SUPER_ADMIN role (subquery). */
  private superAdminIds() {
    return this.db
      .select({ id: userRoles.userId })
      .from(userRoles)
      .innerJoin(roles, eq(userRoles.roleId, roles.id))
      .where(eq(roles.name, "SUPER_ADMIN"));
  }

  /** Active accounts, other than `exceptId`, that hold the SUPER_ADMIN role. */
  private async otherActiveSuperAdmins(exceptId: string) {
    const rows = await this.db
      .select({ id: users.id })
      .from(users)
      .innerJoin(userRoles, eq(userRoles.userId, users.id))
      .innerJoin(roles, eq(userRoles.roleId, roles.id))
      .where(and(eq(roles.name, "SUPER_ADMIN"), eq(users.isActive, true), ne(users.id, exceptId)));
    return rows.length;
  }

  /** Refuses a change that would leave no active Super Admin. */
  private async guardLastSuperAdmin(id: string, change: { deactivate?: boolean; newRoles?: readonly string[]; remove?: boolean }) {
    const current = await this.rolesFor(id);
    if (!current.includes("SUPER_ADMIN")) return;
    const losesRole = change.remove || change.deactivate || (change.newRoles && !change.newRoles.includes("SUPER_ADMIN"));
    if (losesRole && (await this.otherActiveSuperAdmins(id)) === 0) {
      throw new BadRequestException("This is the only active Super Admin. Make another account Super Admin first.");
    }
  }

  /**
   * Who may manage whom: a Super Admin manages every account; an
   * Administrator only staff accounts (creating, editing, resetting or
   * removing them) and may only give the STAFF role. Editing your own
   * account is allowed as long as your role stays the same.
   */
  private guardActor(
    actorRoles: readonly string[] | undefined,
    grantedRoles?: readonly string[],
    target?: { roles: readonly string[]; self: boolean },
  ) {
    if (actorRoles?.includes("SUPER_ADMIN")) return;
    const deny = () => {
      throw new ForbiddenException("Administrators can only manage staff accounts.");
    };
    const onlyStaff = (r: readonly string[]) => r.every((x) => x === "STAFF");
    if (target?.self) {
      if (grantedRoles && [...grantedRoles].sort().join() !== [...target.roles].sort().join()) deny();
      return;
    }
    if (grantedRoles && !onlyStaff(grantedRoles)) deny();
    if (target && !onlyStaff(target.roles)) deny();
  }

  /**
   * Invites someone by email: creates their account (with no usable password)
   * and emails a link, valid for 7 days, where they accept and choose their own
   * password. If email isn't set up, the link is returned so it can be shared.
   */
  async invite(input: { name: string; email: string; role: UserRole }, actorId?: string, actorRoles?: readonly string[]) {
    this.guardActor(actorRoles, [input.role]);
    const email = input.email.toLowerCase().trim();
    const [existing] = await this.db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
    if (existing) throw new ConflictException("Someone with this email already has an account.");
    const [user] = await this.db
      .insert(users)
      .values({ email, name: input.name.trim(), passwordHash: await this.unusablePassword(), isActive: true })
      .returning();
    await this.assignRolesOrUndo(user.id, [input.role]);
    await this.audit.log({ userId: actorId, action: "user.invited", resource: "user", resourceId: user.id, newValue: { email, roles: [input.role] } });
    return { user: this.toDto(user, [input.role]), ...(await this.sendInvite(user.id, user.name, email, actorId)) };
  }

  /** Sends a fresh invitation link (the previous one stops working). */
  async resendInvite(id: string, actorId?: string, actorRoles?: readonly string[]) {
    const [user] = await this.db.select().from(users).where(eq(users.id, id)).limit(1);
    if (!user) throw new NotFoundException("User not found");
    this.guardActor(actorRoles, undefined, { roles: await this.rolesFor(id), self: actorId === id });
    if (user.lastLoginAt || !user.passwordHash.startsWith(INVITE_HASH_PREFIX)) {
      throw new BadRequestException("This person has already accepted their invitation.");
    }
    return this.sendInvite(user.id, user.name, user.email, actorId);
  }

  /** A password hash nobody can sign in with, marked as "invited, not accepted". */
  private async unusablePassword() {
    return INVITE_HASH_PREFIX + (await bcrypt.hash(randomBytes(32).toString("hex"), 12));
  }

  private async sendInvite(userId: string, name: string, email: string, actorId?: string) {
    const token = randomBytes(32).toString("hex");
    await this.db
      .update(users)
      .set({ passwordResetToken: hashToken(token), passwordResetExpiresAt: new Date(Date.now() + INVITE_DAYS * 86_400_000), updatedAt: new Date() })
      .where(eq(users.id, userId));
    const inviteUrl = `${cmsBaseUrl()}/accept-invite?token=${token}`;
    const [inviter] = actorId ? await this.db.select({ name: users.name }).from(users).where(eq(users.id, actorId)).limit(1) : [];
    const sent = await this.mail.sendEmail({
      to: email,
      subject: "You're invited to the SEDA Foundation CMS",
      html: `<p>Hi ${escapeHtml(name)},</p>
        <p>${inviter ? escapeHtml(inviter.name) : "The SEDA Foundation"} has invited you to help manage the SEDA Foundation website.</p>
        <p><a href="${inviteUrl}" style="display:inline-block;background:#8FEA20;color:#03271E;font-weight:bold;padding:12px 20px;border-radius:10px;text-decoration:none">Accept invitation and create your password</a></p>
        <p style="color:#666;font-size:13px">Or open this link: ${inviteUrl}<br/>It expires in ${INVITE_DAYS} days. If you weren't expecting this, you can ignore it.</p>`,
    });
    return { emailSent: sent, ...(sent ? {} : { inviteUrl }) };
  }

  async create(input: CreateUserInput, actorId?: string, actorRoles?: readonly string[]) {
    this.guardActor(actorRoles, input.roles);
    const email = input.email.toLowerCase().trim();
    const [existing] = await this.db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);
    if (existing) throw new ConflictException("Email already in use");

    const passwordHash = await bcrypt.hash(input.password, 12);
    const [user] = await this.db
      .insert(users)
      .values({ email, name: input.name, passwordHash, isActive: input.isActive })
      .returning();

    await this.assignRolesOrUndo(user.id, input.roles);
    await this.audit.log({
      userId: actorId,
      action: "user.created",
      resource: "user",
      resourceId: user.id,
      newValue: { email, roles: input.roles },
    });
    return this.toDto(user, input.roles);
  }

  async update(id: string, input: UpdateUserInput, actorId?: string, actorRoles?: readonly string[]) {
    const [existing] = await this.db.select().from(users).where(eq(users.id, id)).limit(1);
    if (!existing) throw new NotFoundException("User not found");

    const { roles: roleNames, ...fields } = input;
    this.guardActor(actorRoles, roleNames, { roles: await this.rolesFor(id), self: actorId === id });
    await this.guardLastSuperAdmin(id, { deactivate: fields.isActive === false, newRoles: roleNames });
    if (fields.email && fields.email.toLowerCase().trim() !== existing.email) {
      const [taken] = await this.db.select({ id: users.id }).from(users).where(eq(users.email, fields.email.toLowerCase().trim())).limit(1);
      if (taken) throw new ConflictException("Email already in use");
    }
    // Don't let anyone lock themselves out by mistake.
    if (actorId === id) {
      if (fields.isActive === false) throw new BadRequestException("You can't deactivate your own account.");
      const keepsAdmin = (roleNames ?? (await this.rolesFor(id))).some((r) => r === "ADMIN" || r === "SUPER_ADMIN");
      if (!keepsAdmin) throw new BadRequestException("You can't remove your own administrator role.");
    }
    const updates: Partial<typeof users.$inferInsert> = {};
    if (fields.email) updates.email = fields.email.toLowerCase().trim();
    if (fields.name) updates.name = fields.name;
    if (fields.isActive !== undefined) updates.isActive = fields.isActive;

    let user = existing;
    if (Object.keys(updates).length > 0) {
      const [updated] = await this.db
        .update(users)
        .set({ ...updates, updatedAt: new Date() })
        .where(eq(users.id, id))
        .returning();
      user = updated;
    }

    if (roleNames) await this.assignRoles(id, roleNames as UserRole[]);

    await this.audit.log({
      userId: actorId,
      action: "user.updated",
      resource: "user",
      resourceId: id,
      oldValue: { email: existing.email, name: existing.name, isActive: existing.isActive },
      newValue: updates,
    });
    return this.toDto(user, await this.rolesFor(id));
  }

  async remove(id: string, actorId?: string, actorRoles?: readonly string[]) {
    if (actorId === id) throw new BadRequestException("You can't delete your own account.");
    const [existing] = await this.db.select().from(users).where(eq(users.id, id)).limit(1);
    if (!existing) throw new NotFoundException("User not found");
    this.guardActor(actorRoles, undefined, { roles: await this.rolesFor(id), self: false });
    await this.guardLastSuperAdmin(id, { remove: true });
    await this.db.delete(users).where(eq(users.id, id));
    await this.audit.log({
      userId: actorId,
      action: "user.deleted",
      resource: "user",
      resourceId: id,
      oldValue: { email: existing.email },
    });
    return { success: true };
  }

  async setPassword(id: string, password: string, actorId?: string, actorRoles?: readonly string[]) {
    const [existing] = await this.db.select().from(users).where(eq(users.id, id)).limit(1);
    if (!existing) throw new NotFoundException("User not found");
    this.guardActor(actorRoles, undefined, { roles: await this.rolesFor(id), self: actorId === id });
    const passwordHash = await bcrypt.hash(password, 12);
    // A new password also clears any lockout.
    await this.db
      .update(users)
      .set({ passwordHash, failedLoginAttempts: 0, lockedUntil: null, updatedAt: new Date() })
      .where(eq(users.id, id));
    await this.audit.log({
      userId: actorId,
      action: "user.password_changed",
      resource: "user",
      resourceId: id,
    });
    return { success: true };
  }

  /**
   * Gives a just-created account its roles; if that fails, removes the account
   * again so no account is left without a role (and the email stays free).
   */
  private async assignRolesOrUndo(userId: string, roleNames: UserRole[]) {
    try {
      await this.assignRoles(userId, roleNames);
    } catch (err) {
      await this.db.delete(users).where(eq(users.id, userId));
      throw err;
    }
  }

  private async assignRoles(userId: string, roleNames: UserRole[]) {
    await this.db.delete(userRoles).where(eq(userRoles.userId, userId));
    // Roles are a fixed, validated list; create any not yet in the table so a
    // user is never saved without the role they were given.
    if (roleNames.length > 0) {
      await this.db
        .insert(roles)
        .values(roleNames.map((name) => ({ name })))
        .onConflictDoNothing({ target: roles.name });
    }
    const roleRows = await this.db.select().from(roles);
    const byName = new Map(roleRows.map((r) => [r.name, r.id]));
    const inserts = roleNames
      .map((name) => byName.get(name))
      .filter((rid): rid is string => Boolean(rid))
      .map((roleId) => ({ userId, roleId }));
    if (inserts.length > 0) await this.db.insert(userRoles).values(inserts);
  }
}
