import { Inject, Injectable } from "@nestjs/common";
import { sql } from "drizzle-orm";
import { donations, campaigns } from "@dbc/database/schema";
import type { Database } from "@dbc/database";
import { DB } from "../../database/database.module";

// (timeseries lives here to keep report queries together)

@Injectable()
export class PaymentsService {
  constructor(@Inject(DB) private db: Database) {}

  /** Aggregated donation stats for the dashboard/reports. */
  async summary() {
    const [totals] = await this.db.execute(sql`
      select
        coalesce(sum(amount::numeric) filter (where status = 'SUCCESSFUL'), 0)::text as total_raised,
        count(*) filter (where status = 'SUCCESSFUL')::int as successful_count,
        count(*) filter (where status = 'PENDING')::int as pending_count,
        count(*) filter (where status = 'FAILED')::int as failed_count,
        count(*) filter (where status = 'REFUNDED')::int as refunded_count,
        coalesce(sum(amount::numeric) filter (where status = 'SUCCESSFUL' and created_at >= date_trunc('month', now())), 0)::text as this_month,
        coalesce(sum(amount::numeric) filter (where status = 'SUCCESSFUL' and created_at >= date_trunc('day', now())), 0)::text as today
      from donations
    `);
    const row = (totals as unknown as { rows?: Record<string, unknown>[] }).rows?.[0] ?? totals;

    const campaignRows = await this.db.execute(sql`
      select c.id, c.name, c.slug, c.goal_amount, c.currency, c.status,
        coalesce(sum(d.amount::numeric) filter (where d.status = 'SUCCESSFUL'), 0)::text as raised,
        count(distinct d.donor_email) filter (where d.status = 'SUCCESSFUL')::int as supporters
      from campaigns c
      left join donations d on d.campaign_id = c.id
      group by c.id
      order by c.created_at desc
    `);

    const general = await this.db.execute(sql`
      select coalesce(sum(amount::numeric) filter (where status = 'SUCCESSFUL'), 0)::text as total,
             count(*) filter (where status = 'SUCCESSFUL')::int as count
      from donations where campaign_id is null
    `);

    return {
      totals: row,
      campaigns: (campaignRows as unknown as { rows?: unknown[] }).rows ?? campaignRows,
      general: (general as unknown as { rows?: unknown[] }).rows?.[0] ?? general,
    };
  }

  /** Daily successful donation totals for the last N days. */
  async timeseries(days: number) {
    const rows = await this.db.execute(sql`
      select to_char(date_trunc('day', created_at), 'YYYY-MM-DD') as day,
             coalesce(sum(amount::numeric), 0)::text as total,
             count(*)::int as count
      from donations
      where status = 'SUCCESSFUL'
        and created_at >= now() - (${days} || ' days')::interval
      group by 1
      order by 1
    `);
    return (rows as unknown as { rows?: unknown[] }).rows ?? rows;
  }
}
