// Display helpers for the admin. Kept in step with apps/web/src/lib/format.ts.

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

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function campaignProgress(raised: string | number, goal: string | number): number {
  const r = typeof raised === "string" ? Number(raised) : raised;
  const g = typeof goal === "string" ? Number(goal) : goal;
  if (!g || g <= 0) return 0;
  return Math.min(100, Math.round((r / g) * 100));
}
