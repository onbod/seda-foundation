"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { mediaApi } from "@/lib/admin-api";
import { PageHeader } from "@/components/admin/page-header";
import { Button, Input, Field } from "@/components/admin/ui";
import { formatDate } from "@/lib/format";
import { Upload, Search, Trash2, X } from "lucide-react";

export default function MediaPage() {
  const [items, setItems] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<any | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const pageSize = 24;

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await mediaApi.list({ page, pageSize, search: search || undefined });
      setItems(res.items);
      setTotal(res.total);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => { load(); }, [load]);

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setUploading(true);
    setError("");
    for (const file of Array.from(files)) {
      try {
        const presign = await mediaApi.presign({ filename: file.name, mimeType: file.type, sizeBytes: file.size });
        const put = await fetch(presign.uploadUrl, {
          method: "PUT",
          headers: presign.headers,
          body: file,
        });
        if (!put.ok) throw new Error(`Upload failed (${put.status})`);
        await mediaApi.register({
          storageKey: presign.key,
          filename: file.name,
          originalName: file.name,
          mimeType: file.type,
          sizeBytes: file.size,
        });
      } catch (e: any) {
        setError(e.message);
      }
    }
    setUploading(false);
    load();
  }

  async function remove(id: string) {
    if (!confirm("Delete this file?")) return;
    await mediaApi.remove(id);
    load();
  }

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div>
      <PageHeader
        title="Media Library"
        description={`${total} files`}
        actions={
          <>
            <Button variant="outline" onClick={() => fileRef.current?.click()} loading={uploading}>
              <Upload className="h-4 w-4" /> Upload
            </Button>
            <input ref={fileRef} type="file" multiple accept="image/*,application/pdf" className="hidden" onChange={(e) => upload(e.target.files)} />
          </>
        }
      />

      <div className="mb-4 max-w-xs">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <Input placeholder="Search files…" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} className="pl-9" />
        </div>
      </div>

      {error && <p className="mb-4 rounded-md bg-red-50 px-4 py-2 text-sm text-red-700">{error}</p>}

      {loading ? <p className="text-stone-500">Loading…</p> : items.length === 0 ? (
        <div className="rounded-lg border border-dashed border-stone-300 bg-white p-12 text-center text-sm text-stone-500">
          No media yet. Upload images to use across the site.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {items.map((m) => (
            <div key={m.id} className="group relative overflow-hidden rounded-lg border border-stone-200 bg-white">
              <button onClick={() => setSelected(m)} className="block w-full">
                {m.mimeType?.startsWith("image/") ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={m.url} alt={m.altText ?? m.originalName} className="aspect-square w-full object-cover" />
                ) : (
                  <div className="flex aspect-square items-center justify-center bg-stone-100 text-xs text-stone-500">{m.mimeType}</div>
                )}
              </button>
              <div className="p-2">
                <p className="truncate text-xs font-medium text-stone-700" title={m.originalName}>{m.originalName}</p>
                <p className="text-xs text-stone-400">{formatDate(m.createdAt)}</p>
              </div>
              <button onClick={() => remove(m.id)} className="absolute right-2 top-2 rounded-md bg-white/90 p-1.5 text-stone-500 opacity-0 shadow hover:text-red-600 group-hover:opacity-100">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between">
          <p className="text-sm text-stone-500">{total} files</p>
          <div className="flex gap-1">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Prev</Button>
            <span className="px-3 py-1.5 text-sm text-stone-600">{page} / {totalPages}</span>
            <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>Next</Button>
          </div>
        </div>
      )}

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={() => setSelected(null)}>
          <div className="max-w-lg rounded-lg bg-white p-6" onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-semibold">{selected.originalName}</h3>
              <button onClick={() => setSelected(null)}><X className="h-5 w-5 text-stone-500" /></button>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={selected.url} alt={selected.altText ?? ""} className="max-h-64 w-full rounded object-contain" />
            <dl className="mt-4 space-y-1 text-sm">
              <div className="flex justify-between"><dt className="text-stone-500">Type</dt><dd>{selected.mimeType}</dd></div>
              <div className="flex justify-between"><dt className="text-stone-500">Size</dt><dd>{(selected.sizeBytes / 1024).toFixed(1)} KB</dd></div>
              <div className="flex justify-between"><dt className="text-stone-500">Uploaded</dt><dd>{formatDate(selected.createdAt)}</dd></div>
            </dl>
            <p className="mt-3 break-all rounded bg-stone-50 p-2 font-mono text-xs text-stone-600">{selected.url}</p>
          </div>
        </div>
      )}
    </div>
  );
}
