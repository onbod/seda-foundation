export function formatCurrency(amount: string | number, currency = "SLE"): string {
  const n = typeof amount === "string" ? Number(amount) : amount;
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: n % 1 === 0 ? 0 : 2,
    }).format(n);
  } catch {
    return `${currency} ${n.toLocaleString()}`;
  }
}

/**
 * Formats a date for display. `precision` shows only the month or year, for
 * events whose exact day is not known (never invent a day).
 */
export function formatDate(iso: string | null | undefined, precision: "day" | "month" | "year" = "day"): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (precision === "year") return String(d.getUTCFullYear());
  return d.toLocaleDateString("en-GB", {
    ...(precision === "day" ? { day: "numeric" as const } : {}),
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** Machine-readable value for <time dateTime>, matching the shown precision. */
export function dateTimeAttr(iso: string, precision: "day" | "month" | "year" = "day"): string {
  if (precision === "year") return iso.slice(0, 4);
  if (precision === "month") return iso.slice(0, 7);
  return iso;
}

export function campaignProgress(raised: string | number, goal: string | number): number {
  const r = typeof raised === "string" ? Number(raised) : raised;
  const g = typeof goal === "string" ? Number(goal) : goal;
  if (!g || g <= 0) return 0;
  return Math.min(100, Math.round((r / g) * 100));
}
