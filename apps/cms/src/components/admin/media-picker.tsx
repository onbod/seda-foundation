"use client";

import { useEffect, useRef, useState } from "react";
import { mediaApi } from "@/lib/admin-api";
import { Button, Input } from "@/components/admin/ui";

interface MediaItem {
  id: string;
  url: string;
  originalName: string;
  altText: string | null;
  caption: string | null;
  mimeType: string;
}

/**
 * Chooses an image from the media library and stores its id. Alt text and
 * caption are edited on the media item itself (Media page) and are used by the
 * website for the article's featured image.
 */
export function MediaPicker({
  value,
  previewUrl,
  onChange,
}: {
  value: string | null | undefined;
  previewUrl?: string | null;
  onChange: (id: string | null, item?: MediaItem) => void;
}) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<MediaItem[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<MediaItem | null>(null);
  const [uploading, setUploading] = useState(false);
  const [alt, setAlt] = useState("");
  const [altSaved, setAltSaved] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  async function upload(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const m = (await mediaApi.upload(file)) as MediaItem;
      setSelected(m);
      setAlt("");
      setAltSaved(false);
      onChange(m.id, m);
      setOpen(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function saveAlt() {
    if (!selected || !alt.trim()) return;
    try {
      const m = (await mediaApi.update(selected.id, { altText: alt.trim() })) as MediaItem;
      setSelected(m);
      setAltSaved(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save alt text");
    }
  }

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setLoading(true);
    setError("");
    const t = setTimeout(() => {
      mediaApi
        .list({ pageSize: 48, search: search || undefined })
        .then((res) => {
          if (!cancelled) setItems((res.items as MediaItem[]).filter((m) => m.mimeType?.startsWith("image/")));
        })
        .catch((e) => !cancelled && setError(e instanceof Error ? e.message : "Could not load media"))
        .finally(() => !cancelled && setLoading(false));
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [open, search]);

  const shownUrl = selected && selected.id === value ? selected.url : value ? previewUrl : null;

  return (
    <div>
      <div className="flex flex-wrap items-start gap-4">
        {value ? (
          shownUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={shownUrl} alt="" className="h-28 w-40 rounded border border-stone-200 object-cover" />
          ) : (
            <div className="flex h-28 w-40 items-center justify-center rounded border border-stone-200 bg-stone-50 text-xs text-stone-500">Image selected</div>
          )
        ) : (
          <div className="flex h-28 w-40 items-center justify-center rounded border border-dashed border-stone-300 text-xs text-stone-500">No image</div>
        )}
        <div className="flex flex-col gap-2">
          <Button type="button" variant="outline" size="sm" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
            {open ? "Close library" : value ? "Choose another from library" : "Choose from library"}
          </Button>
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif" className="sr-only"
            tabIndex={-1} aria-hidden="true" onChange={(e) => upload(e.target.files?.[0])} />
          <Button type="button" variant="outline" size="sm" loading={uploading} onClick={() => fileRef.current?.click()}>
            Upload new image
          </Button>
          {value && (
            <Button type="button" variant="ghost" size="sm" onClick={() => { setSelected(null); onChange(null); }}>
              Remove image
            </Button>
          )}
          {error && !open && <p className="max-w-xs text-xs text-red-600">{error}</p>}
        </div>
      </div>

      {selected && selected.id === value && (!selected.altText || altSaved) && (
        <div className="mt-3 max-w-xl">
          {altSaved ? (
            <p className="text-xs text-emerald-700" role="status">Alt text saved.</p>
          ) : (
            <>
              <label htmlFor="picker-alt" className="block text-xs font-medium text-amber-800">
                This image has no alt text. Describe what it shows for screen-reader users:
              </label>
              <div className="mt-1 flex gap-2">
                <Input id="picker-alt" value={alt} maxLength={300} onChange={(e) => setAlt(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); saveAlt(); } }} />
                <Button type="button" size="sm" onClick={saveAlt} disabled={!alt.trim()}>Save</Button>
              </div>
            </>
          )}
        </div>
      )}

      {open && (
        <div className="mt-4 rounded-md border border-stone-200 p-4">
          <Input type="search" placeholder="Search media…" aria-label="Search media" value={search} onChange={(e) => setSearch(e.target.value)} />
          {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
          {loading ? (
            <p className="mt-3 text-sm text-stone-500">Loading…</p>
          ) : items.length === 0 ? (
            <p className="mt-3 text-sm text-stone-500">No images found. Use “Upload new image”.</p>
          ) : (
            <ul className="mt-3 grid max-h-80 grid-cols-3 gap-3 overflow-y-auto sm:grid-cols-4">
              {items.map((m) => (
                <li key={m.id}>
                  <button
                    type="button"
                    onClick={() => { setSelected(m); onChange(m.id, m); setOpen(false); }}
                    className={`block w-full overflow-hidden rounded border-2 ${m.id === value ? "border-dbc-green-700" : "border-transparent hover:border-stone-300"}`}
                    aria-pressed={m.id === value}
                    title={m.originalName}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={m.url} alt={m.altText ?? m.originalName} className="aspect-square w-full object-cover" loading="lazy" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
