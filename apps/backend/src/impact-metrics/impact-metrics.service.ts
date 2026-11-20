import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import { asc, eq } from "drizzle-orm";
import { impactMetrics } from "@dbc/database/schema";
import type { Database } from "@dbc/database";
import { DB } from "../database/database.module";
import type { ImpactMetricInput } from "@dbc/validation";
import { AuditService } from "../audit/audit.service";

@Injectable()
export class ImpactMetricsService {
  constructor(
    @Inject(DB) private db: Database,
    private audit: AuditService,
  ) {}

  async list(activeOnly = false) {
    const rows = await this.db
      .select()
      .from(impactMetrics)
      .where(activeOnly ? eq(impactMetrics.isActive, true) : undefined)
      .orderBy(asc(impactMetrics.displayOrder));
    return rows;
  }

  async getById(id: string) {
    const [row] = await this.db
      .select()
      .from(impactMetrics)
      .where(eq(impactMetrics.id, id))
      .limit(1);
    if (!row) throw new NotFoundException("Metric not found");
    return row;
  }

  async create(input: ImpactMetricInput, actorId?: string) {
    const [m] = await this.db.insert(impactMetrics).values(input).returning();
    await this.audit.log({
      userId: actorId,
      action: "impact_metric.created",
      resource: "impact_metric",
      resourceId: m.id,
    });
    return m;
  }

  async update(id: string, input: Partial<ImpactMetricInput>, actorId?: string) {
    await this.getById(id);
    const [updated] = await this.db
      .update(impactMetrics)
      .set({ ...input, updatedAt: new Date() })
      .where(eq(impactMetrics.id, id))
      .returning();
    await this.audit.log({
      userId: actorId,
      action: "impact_metric.updated",
      resource: "impact_metric",
      resourceId: id,
    });
    return updated;
  }

  async remove(id: string, actorId?: string) {
    await this.getById(id);
    await this.db.delete(impactMetrics).where(eq(impactMetrics.id, id));
    await this.audit.log({
      userId: actorId,
      action: "impact_metric.deleted",
      resource: "impact_metric",
      resourceId: id,
    });
    return { success: true };
  }
}
