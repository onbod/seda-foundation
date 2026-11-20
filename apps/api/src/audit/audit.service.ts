import { Inject, Injectable } from "@nestjs/common";
import { desc, eq } from "drizzle-orm";
import { auditLogs } from "@dbc/database/schema";
import type { Database } from "@dbc/database";
import { DB } from "../database/database.module";

export interface AuditEntry {
  userId?: string | null;
  action: string;
  resource: string;
  resourceId?: string | null;
  oldValue?: unknown;
  newValue?: unknown;
  ipAddress?: string | null;
  userAgent?: string | null;
}

@Injectable()
export class AuditService {
  constructor(@Inject(DB) private db: Database) {}

  async log(entry: AuditEntry) {
    try {
      await this.db.insert(auditLogs).values({
        userId: entry.userId ?? null,
        action: entry.action,
        resource: entry.resource,
        resourceId: entry.resourceId ?? null,
        oldValue: (entry.oldValue ?? null) as never,
        newValue: (entry.newValue ?? null) as never,
        ipAddress: entry.ipAddress ?? null,
        userAgent: entry.userAgent ?? null,
      });
    } catch {
      // Audit failures must never break the main operation.
    }
  }

  async list(params: { page: number; pageSize: number; resource?: string; userId?: string }) {
    const { page, pageSize, resource, userId } = params;
    const where = resource
      ? eq(auditLogs.resource, resource)
      : userId
        ? eq(auditLogs.userId, userId)
        : undefined;
    const [rows, count] = await Promise.all([
      this.db
        .select()
        .from(auditLogs)
        .where(where)
        .orderBy(desc(auditLogs.createdAt))
        .limit(pageSize)
        .offset((page - 1) * pageSize),
      this.db.select({ id: auditLogs.id }).from(auditLogs).where(where),
    ]);
    return {
      items: rows,
      total: count.length,
      page,
      pageSize,
      totalPages: Math.ceil(count.length / pageSize),
    };
  }
}
