import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { eq, ilike, or, desc } from "drizzle-orm";
import * as bcrypt from "bcryptjs";
import { users, userRoles, roles } from "@dbc/database/schema";
import type { Database } from "@dbc/database";
import { DB } from "../database/database.module";
import type { UserDto, UserRole } from "@dbc/types";
import type { CreateUserInput, UpdateUserInput } from "@dbc/validation";
import { AuditService } from "../audit/audit.service";

@Injectable()
export class UsersService {
  constructor(
    @Inject(DB) private db: Database,
    private audit: AuditService,
  ) {}

  private async rolesFor(userId: string): Promise<UserRole[]> {
    const rows = await this.db
      .select({ name: roles.name })
      .from(userRoles)
      .innerJoin(roles, eq(userRoles.roleId, roles.id))
      .where(eq(userRoles.userId, userId));
    return rows.map((r) => r.name as UserRole);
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
    };
  }

  async list(params: { page: number; pageSize: number; search?: string }) {
    const { page, pageSize, search } = params;
    const where = search
      ? or(ilike(users.email, `%${search}%`), ilike(users.name, `%${search}%`))
      : undefined;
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

  async getById(id: string) {
    const [user] = await this.db.select().from(users).where(eq(users.id, id)).limit(1);
    if (!user) throw new NotFoundException("User not found");
    return this.toDto(user, await this.rolesFor(user.id));
  }

  async create(input: CreateUserInput, actorId?: string) {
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

    await this.assignRoles(user.id, input.roles);
    await this.audit.log({
      userId: actorId,
      action: "user.created",
      resource: "user",
      resourceId: user.id,
      newValue: { email, roles: input.roles },
    });
    return this.toDto(user, input.roles);
  }

  async update(id: string, input: UpdateUserInput, actorId?: string) {
    const [existing] = await this.db.select().from(users).where(eq(users.id, id)).limit(1);
    if (!existing) throw new NotFoundException("User not found");

    const { roles: roleNames, ...fields } = input;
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

  async remove(id: string, actorId?: string) {
    const [existing] = await this.db.select().from(users).where(eq(users.id, id)).limit(1);
    if (!existing) throw new NotFoundException("User not found");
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

  async setPassword(id: string, password: string, actorId?: string) {
    const [existing] = await this.db.select().from(users).where(eq(users.id, id)).limit(1);
    if (!existing) throw new NotFoundException("User not found");
    const passwordHash = await bcrypt.hash(password, 12);
    await this.db.update(users).set({ passwordHash }).where(eq(users.id, id));
    await this.audit.log({
      userId: actorId,
      action: "user.password_changed",
      resource: "user",
      resourceId: id,
    });
    return { success: true };
  }

  private async assignRoles(userId: string, roleNames: UserRole[]) {
    await this.db.delete(userRoles).where(eq(userRoles.userId, userId));
    const roleRows = await this.db.select().from(roles);
    const byName = new Map(roleRows.map((r) => [r.name, r.id]));
    const inserts = roleNames
      .map((name) => byName.get(name))
      .filter((rid): rid is string => Boolean(rid))
      .map((roleId) => ({ userId, roleId }));
    if (inserts.length > 0) await this.db.insert(userRoles).values(inserts);
  }
}
