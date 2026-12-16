import { NotFoundException } from "@nestjs/common";
import { and, asc, eq, ilike, type SQL } from "drizzle-orm";
import type { PgColumn, PgTable } from "drizzle-orm/pg-core";
import type { Database } from "@dbc/database";
import type { AuditService } from "../../audit/audit.service";

/** Columns every CMS-managed website collection has. */
type OrderedTable = PgTable & {
  id: PgColumn;
  isActive: PgColumn;
  displayOrder: PgColumn;
  createdAt: PgColumn;
};

/**
 * CRUD for a website collection that the CMS orders and switches on or off
 * (board members, gallery photos, hero slides). The public list returns only
 * active rows in display order; every write is audit-logged.
 */
export class OrderedCollectionService<Row extends { id: string }, Input extends object> {
  constructor(
    private db: Database,
    private audit: AuditService,
    private table: OrderedTable,
    /** Singular resource name for errors and audit entries, e.g. "board_member". */
    private resource: string,
    /** Field used to label audit entries, e.g. "name" or "title". */
    private labelField: keyof Row & string,
  ) {}

  async list(params: { page: number; pageSize: number; activeOnly?: boolean; search?: string }) {
    const { page, pageSize, activeOnly, search } = params;
    const conditions: SQL[] = [];
    if (activeOnly) conditions.push(eq(this.table.isActive, true));
    // Search the label column (name, title or description); % and _ are matched literally.
    if (search?.trim()) {
      const term = search.trim().slice(0, 100).replace(/[\\%_]/g, (c) => `\\${c}`);
      conditions.push(ilike((this.table as unknown as Record<string, PgColumn>)[this.labelField], `%${term}%`));
    }
    const where: SQL | undefined = conditions.length ? and(...conditions) : undefined;
    const [items, all] = await Promise.all([
      this.db
        .select()
        .from(this.table as PgTable)
        .where(where)
        .orderBy(asc(this.table.displayOrder), asc(this.table.createdAt))
        .limit(pageSize)
        .offset((page - 1) * pageSize),
      this.db.select({ id: this.table.id }).from(this.table as PgTable).where(where),
    ]);
    return {
      items: items as unknown as Row[],
      total: all.length,
      page,
      pageSize,
      totalPages: Math.ceil(all.length / pageSize),
    };
  }

  async getById(id: string): Promise<Row> {
    const [row] = await this.db
      .select()
      .from(this.table as PgTable)
      .where(eq(this.table.id, id))
      .limit(1);
    if (!row) throw new NotFoundException(`${this.resource.replace(/_/g, " ")} not found`);
    return row as unknown as Row;
  }

  async create(input: Input, actorId?: string): Promise<Row> {
    const [row] = (await this.db
      .insert(this.table)
      .values(clean(input) as never)
      .returning()) as unknown as Row[];
    await this.audit.log({
      userId: actorId,
      action: `${this.resource}.created`,
      resource: this.resource,
      resourceId: row.id,
      newValue: { [this.labelField]: row[this.labelField] },
    });
    return row;
  }

  async update(id: string, input: Partial<Input>, actorId?: string): Promise<Row> {
    await this.getById(id);
    await this.db
      .update(this.table)
      .set({ ...clean(input), updatedAt: new Date() } as never)
      .where(eq(this.table.id, id));
    await this.audit.log({
      userId: actorId,
      action: `${this.resource}.updated`,
      resource: this.resource,
      resourceId: id,
    });
    return this.getById(id);
  }

  async remove(id: string, actorId?: string) {
    const existing = await this.getById(id);
    await this.db.delete(this.table).where(eq(this.table.id, id));
    await this.audit.log({
      userId: actorId,
      action: `${this.resource}.deleted`,
      resource: this.resource,
      resourceId: id,
      oldValue: { [this.labelField]: existing[this.labelField] },
    });
    return { success: true };
  }
}

/** Drop undefined keys (left unchanged) and store empty strings as null. */
function clean(input: object): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(input)) {
    if (v === undefined) continue;
    out[k] = v === "" ? null : v;
  }
  return out;
}
