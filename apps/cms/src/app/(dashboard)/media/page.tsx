"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { mediaApi } from "@/lib/admin-api";
import { PageHeader } from "@/components/admin/page-header";
import { Button, Input, Field, Textarea } from "@/components/admin/ui";
import { formatDate } from "@/lib/format";
import { Search, Trash2, Upload, X } from "lucide-react";

const ACCEPTED_IMAGES = "image/jpeg,image/png,image/webp,image/gif,image/avif";

export default function MediaPage() {
  const [items, setItems] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState("");
  const [selected, setSelected] = useState<any | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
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

  async function uploadFiles(files: FileList | null) {
    if (!files?.length) return;
    setError("");
    const failed: string[] = [];
    let last: any = null;
    for (const [i, file] of Array.from(files).entries()) {
      setUploading(`Uploading ${i + 1} of ${files.length}…`);
      try {
        last = await mediaApi.upload(file);
      } catch (e: any) {
        failed.push(`${file.name}: ${e.message}`);
      }
    }
    setUploading("");
    if (fileInput.current) fileInput.current.value = "";
    if (failed.length) setError(failed.join(" · "));
    setPage(1);
    await load();
    // Open the last upload so the editor can add alt text and a caption.
    if (last && files.length === 1) setSelected(last);
  }

  async function remove(id: string) {
    if (!confirm("Delete this file? Articles using it will lose their image.")) return;
    await mediaApi.remove(id);
    if (selected?.id === id) setSelected(null);
    load();
  }

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div>
      <PageHeader
        title="Media Library"
        description={`${total} files · Upload photos here, then choose them as the featured image on stories and news.`}
        actions={
          <>
            <input ref={fileInput} type="file" accept={ACCEPTED_IMAGES} multiple className="sr-only" id="media-upload"
              onChange={(e) => uploadFiles(e.target.files)} />
            <Button type="button" onClick={() => fileInput.current?.click()} loading={Boolean(uploading)}>
              <Upload className="mr-2 h-4 w-4" /> Upload images
            </Button>
          </>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-4">
        <div className="relative w-full max-w-xs">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <Input placeholder="Search files…" aria-label="Search files" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} className="pl-9" />
        </div>
        {uploading && <p className="text-sm text-stone-600" role="status">{uploading}</p>}
      </div>
      <p className="mb-4 text-xs text-stone-500">JPEG, PNG, WebP, GIF or AVIF, up to 10 MB each. Landscape photos at least 1600 px wide work best.</p>

      {error && <p className="mb-4 rounded-md bg-red-50 px-4 py-2 text-sm text-red-700">{error}</p>}

      {loading ? <p className="text-stone-500">Loading…</p> : items.length === 0 ? (
        <button type="button" onClick={() => fileInput.current?.click()}
          className="w-full rounded-lg border border-dashed border-stone-300 bg-white p-12 text-center text-sm text-stone-500 hover:border-dbc-green-600">
          No media yet. Click to upload your first images.
        </button>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {items.map((m) => (
            <div key={m.id} className="group relative overflow-hidden rounded-lg border border-stone-200 bg-white">
              <button onClick={() => setSelected(m)} className="block w-full" aria-label={`Edit details for ${m.originalName}`}>
                {m.mimeType?.startsWith("image/") ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={m.url} alt={m.altText ?? m.originalName} className="aspect-square w-full object-cover" loading="lazy" />
                ) : (
                  <div className="flex aspect-square items-center justify-center bg-stone-100 text-xs text-stone-500">{m.mimeType}</div>
                )}
              </button>
              <div className="p-2">
                <p className="truncate text-xs font-medium text-stone-700" title={m.originalName}>{m.originalName}</p>
                <p className="text-xs text-stone-400">
                  {formatDate(m.createdAt)}
                  {!m.altText && <span className="ml-1 text-amber-700">· no alt text</span>}
                </p>
              </div>
              <button onClick={() => remove(m.id)} aria-label={`Delete ${m.originalName}`}
                className="absolute right-2 top-2 rounded-md bg-white/90 p-1.5 text-stone-500 opacity-0 shadow hover:text-red-600 focus:opacity-100 group-hover:opacity-100">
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
        <MediaDetails
          item={selected}
          onClose={() => setSelected(null)}
          onSaved={(m) => { setSelected(null); setItems((prev) => prev.map((x) => (x.id === m.id ? m : x))); }}
          onDelete={() => remove(selected.id)}
        />
      )}
    </div>
  );
}

function MediaDetails({ item, onClose, onSaved, onDelete }: {
  item: any;
  onClose: () => void;
  onSaved: (m: any) => void;
  onDelete: () => void;
}) {
  const [altText, setAltText] = useState(item.altText ?? "");
  const [caption, setCaption] = useState(item.caption ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const updated = await mediaApi.update(item.id, { altText: altText.trim() || null, caption: caption.trim() || null });
      onSaved(updated);
    } catch (err: any) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-labelledby="media-title"
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-lg bg-white p-6" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between gap-4">
          <h3 id="media-title" className="truncate font-semibold">{item.originalName}</h3>
          <button onClick={onClose} aria-label="Close"><X className="h-5 w-5 text-stone-500" /></button>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={item.url} alt={item.altText ?? ""} className="max-h-64 w-full rounded bg-stone-50 object-contain" />
        <form onSubmit={save} className="mt-5 space-y-4">
          <Field label="Alt text" hint="Describe what the photo shows for people using screen readers, e.g. “Pupils reading together in a classroom”. Required for photos used in articles.">
            <Input value={altText} maxLength={300} onChange={(e) => setAltText(e.target.value)} />
          </Field>
          <Field label="Caption" hint="Shown under the photo on the website. Include the photographer's credit if needed.">
            <Textarea rows={2} value={caption} onChange={(e) => setCaption(e.target.value)} />
          </Field>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" loading={saving}>Save details</Button>
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="button" variant="ghost" className="ml-auto text-red-600" onClick={onDelete}>Delete</Button>
          </div>
        </form>
        <dl className="mt-5 space-y-1 border-t border-stone-100 pt-4 text-sm">
          <div className="flex justify-between"><dt className="text-stone-500">Type</dt><dd>{item.mimeType}</dd></div>
          {item.width && <div className="flex justify-between"><dt className="text-stone-500">Dimensions</dt><dd>{item.width} × {item.height}px</dd></div>}
          <div className="flex justify-between"><dt className="text-stone-500">Size</dt><dd>{(item.sizeBytes / 1024).toFixed(1)} KB</dd></div>
          <div className="flex justify-between"><dt className="text-stone-500">Uploaded</dt><dd>{formatDate(item.createdAt)}</dd></div>
        </dl>
      </div>
    </div>
  );
}
