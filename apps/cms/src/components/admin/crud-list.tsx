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
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<string | null>(null);

  // Search after a short pause in typing, not on every keystroke.
  useEffect(() => {
    const t = setTimeout(() => {
      setQuery(search.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [search]);
  const [error, setError] = useState("");
  const pageSize = 15;

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetcher({ page, pageSize, search: query || undefined });
      const items = (res as ListResponse).items ?? (res as { items: T[] }).items;
      setData(items);
      setTotal((res as ListResponse).total ?? items.length);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, [fetcher, page, query]);

  useEffect(() => {
    load();
  }, [load]);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  async function remove(id: string) {
    if (!onDelete || !confirm("Delete this record? This can't be undone.")) return;
    setDeleting(id);
    setError("");
    try {
      await onDelete(id);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed");
    } finally {
      setDeleting(null);
    }
  }

  /** Edit / duplicate / delete buttons for one row (shared by table and cards). */
  const actions = (row: T) => (
    <div className="flex justify-end gap-1">
      {rowHref && (
        <Link href={rowHref(row)} className="rounded-md p-2 text-stone-500 hover:bg-stone-100 hover:text-dbc-green-700" title="View" aria-label="View">
          <Pencil className="h-4 w-4" />
        </Link>
      )}
      {editBase && (
        <Link href={`${editBase}/${row.id}/edit`} className="rounded-md p-2 text-stone-500 hover:bg-stone-100 hover:text-dbc-green-700" title="Edit" aria-label="Edit">
          <Pencil className="h-4 w-4" />
        </Link>
      )}
      {onDuplicate && (
        <button onClick={() => onDuplicate(row.id)} className="rounded-md p-2 text-stone-500 hover:bg-stone-100 hover:text-dbc-green-700" title="Duplicate" aria-label="Duplicate">
          <Copy className="h-4 w-4" />
        </button>
      )}
      {onDelete && (
        <button onClick={() => remove(row.id)} disabled={deleting === row.id} className="rounded-md p-2 text-stone-500 hover:bg-red-50 hover:text-red-600 disabled:opacity-50" title="Delete" aria-label="Delete">
          <Trash2 className="h-4 w-4" />
        </button>
      )}
    </div>
  );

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
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <Input
            placeholder="Search…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label={`Search ${title.toLowerCase()}`}
            className="pl-9"
          />
        </div>
      </div>

      {error && <p className="mb-4 rounded-md bg-red-50 px-4 py-2 text-sm text-red-700">{error}</p>}

      {/* Phones: one card per record */}
      <ul className="space-y-3 md:hidden">
        {loading && <li className="rounded-lg border border-stone-200 bg-white px-4 py-8 text-center text-sm text-stone-500">Loading…</li>}
        {!loading && data.length === 0 && (
          <li className="rounded-lg border border-stone-200 bg-white p-4"><EmptyState message="No records found." /></li>
        )}
        {!loading && data.map((row) => (
          <li key={row.id} className="rounded-lg border border-stone-200 bg-white p-4">
            <dl className="space-y-2">
              {columns.map((c) => (
                <div key={c.key} className={c.label ? "flex items-start justify-between gap-4 text-sm" : "text-sm"}>
                  {c.label && <dt className="shrink-0 font-medium text-stone-500">{c.label}</dt>}
                  <dd className={`min-w-0 break-words text-stone-800 ${c.label ? "text-right" : ""}`}>
                    {c.render ? c.render(row) : String((row as any)[c.key] ?? "—")}
                  </dd>
                </div>
              ))}
            </dl>
            <div className="mt-3 border-t border-stone-100 pt-2">{actions(row)}</div>
          </li>
        ))}
      </ul>

      {/* Tablet and up: table */}
      <div className="hidden overflow-x-auto rounded-lg border border-stone-200 bg-white md:block">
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
                <td className="px-4 py-3">{actions(row)}</td>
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
