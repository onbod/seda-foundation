import { BadRequestException } from "@nestjs/common";
import { sql, type SQL } from "drizzle-orm";

/** All reporting uses Sierra Leone time (GMT, no daylight saving). */
export const REPORT_TZ = "Africa/Freetown";
export type Unit = "hour" | "day" | "week" | "month";

export interface Range {
  /** Inclusive local dates, YYYY-MM-DD. */
  from: string;
  to: string;
  days: number;
  /** The equal-length period immediately before. */
  prevFrom: string;
  prevTo: string;
  unit: Unit;
}

const DAY = 86_400_000;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const toDate = (s: string) => new Date(`${s}T00:00:00Z`);
const fmt = (d: Date) => d.toISOString().slice(0, 10);

export function todayLocal(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: REPORT_TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}

/** Hourly for a day or two, daily up to ~3 months, weekly up to ~a year, then monthly. */
export function unitFor(days: number): Unit {
  if (days <= 2) return "hour";
  if (days <= 92) return "day";
  if (days <= 366) return "week";
  return "month";
}

export function parseRange(from?: string, to?: string): Range {
  const today = todayLocal();
  const t = to && DATE_RE.test(to) ? to : today;
  const f = from && DATE_RE.test(from) ? from : fmt(new Date(toDate(t).getTime() - 29 * DAY));
  if ((from && !DATE_RE.test(from)) || (to && !DATE_RE.test(to))) throw new BadRequestException("Dates must be YYYY-MM-DD");
  if (Number.isNaN(toDate(f).getTime()) || Number.isNaN(toDate(t).getTime())) throw new BadRequestException("Invalid date");
  const days = Math.round((toDate(t).getTime() - toDate(f).getTime()) / DAY) + 1;
  if (days < 1) throw new BadRequestException("The start date must be on or before the end date");
  if (days > 731) throw new BadRequestException("Choose a period of two years or less");
  const prevTo = fmt(new Date(toDate(f).getTime() - DAY));
  const prevFrom = fmt(new Date(toDate(prevTo).getTime() - (days - 1) * DAY));
  return { from: f, to: t, days, prevFrom, prevTo, unit: unitFor(days) };
}

export const previousOf = (r: Range): Range => ({ ...r, from: r.prevFrom, to: r.prevTo });

/** Start of `from` and end of `to` (exclusive) as timestamps in the reporting time zone. */
export const startOf = (from: string): SQL => sql`(${from}::date::timestamp at time zone ${REPORT_TZ})`;
export const endOf = (to: string): SQL => sql`((${to}::date + 1)::timestamp at time zone ${REPORT_TZ})`;
/** `column` within [from, to] (whole local days). */
export const within = (column: SQL, from: string, to: string): SQL =>
  sql`${column} >= ${startOf(from)} and ${column} < ${endOf(to)}`;
/** A timestamp column's local-time bucket start. */
export const bucketOf = (column: SQL, unit: Unit): SQL => sql`date_trunc(${unit}, ${column} at time zone ${REPORT_TZ})`;

/** Every bucket start in the range, so empty periods show as zero rather than disappearing. */
export const bucketSeries = (r: Pick<Range, "from" | "to">, unit: Unit): SQL =>
  sql`select generate_series(
        date_trunc(${unit}, ${r.from}::date::timestamp),
        date_trunc(${unit}, (${r.to}::date + 1)::timestamp - interval '1 second'),
        ('1 ' || ${unit})::interval
      ) as bucket`;

/** Percentage change, or null when there is no baseline to compare with. */
export function change(current: number, previous: number | null | undefined): number | null {
  if (previous === null || previous === undefined || previous === 0) return null;
  return Math.round(((current - previous) / previous) * 1000) / 10;
}
