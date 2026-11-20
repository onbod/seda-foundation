"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Search, Pencil, Trash2, Copy } from "lucide-react";
import { Button, Input, Select } from "@/components/admin/ui";
import { PageHeader, EmptyState, StatusBadge } from "@/components/admin/page-header";
import { formatDate } from "@/lib/format";

export interface Column<T> {
  key: string;
  label: string;
  render?: (row: T) => React.ReactNode;
}

interface ListResponse {
  items: any[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export function CrudList<T extends { id: string }>({
  title,
  description,
  columns,
  fetcher,
  newHref,
  editBase,
  onDelete,
  onDuplicate,
  filters,
  rowHref,
}: {
  title: string;
  description?: string;
  columns: Column<T>[];
  fetcher: (params: Record<string, string | number | undefined>) => Promise<ListResponse | { items: T[] }>;
  newHref?: string;
  editBase?: string;
  onDelete?: (id: string) => Promise<unknown>;
  onDuplicate?: (id: string) => Promise<unknown>;
  filters?: React.ReactNode;
  rowHref?: (row: T) => string;
}) {
  const [data, setData] = useState<T[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const pageSize = 15;

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetcher({ page, pageSize, search: search || undefined });
      const items = (res as ListResponse).items ?? (res as { items: T[] }).items;
      setData(items);
      setTotal((res as ListResponse).total ?? items.length);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, [fetcher, page, search]);

  useEffect(() => {
    load();
  }, [load]);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div>
      <PageHeader
        title={title}
        description={description}
        actions={
          <>
            {filters}
            {newHref && (
              <Link href={newHref}>
                <Button><Plus className="h-4 w-4" /> New</Button>
              </Link>
            )}
          </>
        }
      />

      <div className="mb-4">
        <div className="relative max-w-xs">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <Input
            placeholder="Search…"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="pl-9"
          />
        </div>
      </div>

      {error && <p className="mb-4 rounded-md bg-red-50 px-4 py-2 text-sm text-red-700">{error}</p>}

      <div className="overflow-x-auto rounded-lg border border-stone-200 bg-white">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-stone-200 bg-stone-50 text-left">
              {columns.map((c) => (
                <th key={c.key} className="px-4 py-3 font-semibold text-stone-600">{c.label}</th>
              ))}
              <th className="px-4 py-3 font-semibold text-stone-600 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {loading && (
              <tr><td colSpan={columns.length + 1} className="px-4 py-10 text-center text-stone-500">Loading…</td></tr>
            )}
            {!loading && data.length === 0 && (
              <tr><td colSpan={columns.length + 1} className="px-4 py-10"><EmptyState message="No records found." /></td></tr>
            )}
            {!loading && data.map((row) => (
              <tr key={row.id} className="hover:bg-stone-50">
                {columns.map((c) => (
                  <td key={c.key} className="px-4 py-3 text-stone-700">
                    {c.render ? c.render(row) : String((row as any)[c.key] ?? "—")}
                  </td>
                ))}
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-1">
                    {rowHref && (
                      <Link href={rowHref(row)} className="rounded-md p-1.5 text-stone-500 hover:bg-stone-100 hover:text-dbc-green-700" title="View">
                        <Pencil className="h-4 w-4" />
                      </Link>
                    )}
                    {editBase && (
                      <Link href={`${editBase}/${row.id}/edit`} className="rounded-md p-1.5 text-stone-500 hover:bg-stone-100 hover:text-dbc-green-700" title="Edit">
                        <Pencil className="h-4 w-4" />
                      </Link>
                    )}
                    {onDuplicate && (
                      <button onClick={() => onDuplicate(row.id)} className="rounded-md p-1.5 text-stone-500 hover:bg-stone-100 hover:text-dbc-green-700" title="Duplicate">
                        <Copy className="h-4 w-4" />
                      </button>
                    )}
                    {onDelete && (
                      <button
                        onClick={async () => {
                          if (!confirm("Delete this record?")) return;
                          await onDelete(row.id);
                          load();
                        }}
                        className="rounded-md p-1.5 text-stone-500 hover:bg-red-50 hover:text-red-600"
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between">
          <p className="text-sm text-stone-500">{total} records</p>
          <div className="flex gap-1">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Prev</Button>
            <span className="px-3 py-1.5 text-sm text-stone-600">{page} / {totalPages}</span>
            <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>Next</Button>
          </div>
        </div>
      )}
    </div>
  );
}

export { StatusBadge, formatDate };
