"use client";

import { Button } from "@/components/admin/ui";

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold text-stone-900">{title}</h1>
        {description && <p className="mt-1 text-sm text-stone-500">{description}</p>}
      </div>
      {actions && <div className="flex gap-2">{actions}</div>}
    </div>
  );
}

export function StatCard({ label, value, hint }: { label: string; value: string | number; hint?: string }) {
  return (
    <div className="rounded-lg border border-stone-200 bg-white p-5">
      <p className="text-sm font-medium text-stone-500">{label}</p>
      <p className="mt-2 text-2xl font-bold text-stone-900">{value}</p>
      {hint && <p className="mt-1 text-xs text-stone-400">{hint}</p>}
    </div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    SUCCESSFUL: "bg-emerald-100 text-emerald-800",
    PUBLISHED: "bg-emerald-100 text-emerald-800",
    ACTIVE: "bg-emerald-100 text-emerald-800",
    COMPLETED: "bg-blue-100 text-blue-800",
    PROCESSING: "bg-amber-100 text-amber-800",
    PENDING: "bg-amber-100 text-amber-800",
    REVIEW: "bg-blue-100 text-blue-800",
    SCHEDULED: "bg-blue-100 text-blue-800",
    PAUSED: "bg-amber-100 text-amber-800",
    FAILED: "bg-red-100 text-red-800",
    CANCELLED: "bg-red-100 text-red-800",
    REFUNDED: "bg-purple-100 text-purple-800",
    ARCHIVED: "bg-stone-200 text-stone-600",
    DRAFT: "bg-stone-200 text-stone-600",
  };
  return (
    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${map[status] ?? "bg-stone-100 text-stone-700"}`}>
      {status}
    </span>
  );
}

export function EmptyState({ message }: { message: string }) {
  return (
    <div className="rounded-lg border border-dashed border-stone-300 bg-white p-12 text-center">
      <p className="text-sm text-stone-500">{message}</p>
    </div>
  );
}

export { Button };
