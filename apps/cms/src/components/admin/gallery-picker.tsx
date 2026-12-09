"use client";

import { useEffect, useRef, useState } from "react";
import { mediaApi } from "@/lib/admin-api";
import { Button, Input } from "@/components/admin/ui";

export interface GalleryItem {
  id: string;
  url: string;
  altText?: string | null;
  alt?: string | null;
}

interface MediaItem {
  id: string;
  url: string;
  originalName: string;
  altText: string | null;
  mimeType: string;
}

/**
 * Chooses several images from the media library, in display order. Alt text
 * and captions come from each image's details on the Media page.
 */
export function GalleryPicker({
  value,
  onChange,
  max = 20,
}: {
  value: GalleryItem[];
  onChange: (items: GalleryItem[]) => void;
  max?: number;
}) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<MediaItem[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const full = value.length >= max;
  const chosen = new Set(value.map((v) => v.id));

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

  function toggle(m: MediaItem) {
    if (chosen.has(m.id)) onChange(value.filter((v) => v.id !== m.id));
    else if (!full) onChange([...value, { id: m.id, url: m.url, altText: m.altText }]);
  }

  function move(i: number, d: -1 | 1) {
    const next = [...value];
    const j = i + d;
    if (j < 0 || j >= next.length) return;
    [next[i], next[j]] = [next[j]!, next[i]!];
    onChange(next);
  }

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setUploading(true);
    setError("");
    const added: GalleryItem[] = [];
    try {
      for (const file of Array.from(files).slice(0, max - value.length)) {
        const m = (await mediaApi.upload(file)) as MediaItem;
        added.push({ id: m.id, url: m.url, altText: m.altText });
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      if (added.length) onChange([...value, ...added]);
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  const missingAlt = value.filter((v) => !(v.altText ?? v.alt)).length;

  return (
    <div>
      {value.length === 0 ? (
        <p className="text-sm text-stone-500">No gallery photos. The article shows only its featured image.</p>
      ) : (
        <ol className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {value.map((v, i) => (
            <li key={v.id} className="rounded border border-stone-200 p-1.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={v.url} alt={v.altText ?? v.alt ?? ""} className="aspect-[4/3] w-full rounded object-cover" />
              <div className="mt-1.5 flex items-center justify-between gap-1 text-xs">
                <span className="font-medium text-stone-600">{i + 1}</span>
                <span className="flex gap-1">
                  <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="rounded px-1.5 py-0.5 hover:bg-stone-100 disabled:opacity-30" aria-label={`Move photo ${i + 1} earlier`}>←</button>
                  <button type="button" onClick={() => move(i, 1)} disabled={i === value.length - 1} className="rounded px-1.5 py-0.5 hover:bg-stone-100 disabled:opacity-30" aria-label={`Move photo ${i + 1} later`}>→</button>
                  <button type="button" onClick={() => onChange(value.filter((x) => x.id !== v.id))} className="rounded px-1.5 py-0.5 text-red-700 hover:bg-red-50" aria-label={`Remove photo ${i + 1}`}>✕</button>
                </span>
              </div>
            </li>
          ))}
        </ol>
      )}
      {missingAlt > 0 && (
        <p className="mt-2 text-xs text-amber-800">
          {missingAlt} {missingAlt === 1 ? "photo has" : "photos have"} no alt text. Add a description on the Media page.
        </p>
      )}

      <div className="mt-3 flex flex-wrap gap-2">
        <Button type="button" variant="outline" size="sm" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
          {open ? "Close library" : "Add from library"}
        </Button>
        <input ref={fileRef} type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif,image/avif" className="sr-only"
          tabIndex={-1} aria-hidden="true" onChange={(e) => upload(e.target.files)} />
        <Button type="button" variant="outline" size="sm" loading={uploading} disabled={full} onClick={() => fileRef.current?.click()}>
          Upload photos
        </Button>
        <span className="self-center text-xs text-stone-500">{value.length} / {max}</span>
      </div>
      {error && !open && <p className="mt-2 text-xs text-red-600">{error}</p>}

      {open && (
        <div className="mt-4 rounded-md border border-stone-200 p-4">
          <Input type="search" placeholder="Search media…" aria-label="Search media" value={search} onChange={(e) => setSearch(e.target.value)} />
          <p className="mt-2 text-xs text-stone-500">Click photos to add or remove them.</p>
          {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
          {loading ? (
            <p className="mt-3 text-sm text-stone-500">Loading…</p>
          ) : items.length === 0 ? (
            <p className="mt-3 text-sm text-stone-500">No images found. Use “Upload photos”.</p>
          ) : (
            <ul className="mt-3 grid max-h-80 grid-cols-3 gap-3 overflow-y-auto sm:grid-cols-4">
              {items.map((m) => {
                const on = chosen.has(m.id);
                return (
                  <li key={m.id}>
                    <button
                      type="button"
                      onClick={() => toggle(m)}
                      disabled={!on && full}
                      className={`relative block w-full overflow-hidden rounded border-2 disabled:opacity-40 ${on ? "border-dbc-green-700" : "border-transparent hover:border-stone-300"}`}
                      aria-pressed={on}
                      title={m.originalName}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={m.url} alt={m.altText ?? m.originalName} className="aspect-square w-full object-cover" loading="lazy" />
                      {on && (
                        <span className="absolute right-1 top-1 rounded-full bg-dbc-green-700 px-1.5 text-xs font-bold text-white">
                          {value.findIndex((v) => v.id === m.id) + 1}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
