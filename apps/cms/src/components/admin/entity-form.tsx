"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/admin/page-header";
import { Button, Field, Input, Textarea, Select, Card } from "@/components/admin/ui";
import { MediaPicker } from "@/components/admin/media-picker";
import { GalleryPicker } from "@/components/admin/gallery-picker";

export interface FieldDef {
  name: string;
  label: string;
  type?: "text" | "textarea" | "number" | "select" | "checkbox" | "email" | "url" | "datetime-local" | "media" | "gallery" | "image";
  options?: { value: string; label: string }[];
  required?: boolean;
  hint?: string;
  rows?: number;
  /** media: field of the loaded record holding the current image URL, for the preview. */
  previewField?: string;
  /** select: lets editors add an option inline (e.g. a new category). */
  onCreateOption?: (label: string) => Promise<{ value: string; label: string }>;
  createLabel?: string;
  /** image: extra fields to set from the chosen media item (e.g. width and height). */
  imageExtras?: (item: { width?: number | null; height?: number | null }) => Record<string, unknown>;
}

export function EntityForm({
  title,
  fields,
  initial,
  onSubmit,
  submitLabel = "Save",
  backHref,
  quickActions,
}: {
  /** Extra save buttons that also set fields, e.g. { label: "Publish", set: { status: "PUBLISHED" } }. */
  quickActions?: { label: string; set: Record<string, any>; primary?: boolean }[];
  title: string;
  fields: FieldDef[];
  initial?: Record<string, any>;
  onSubmit: (data: Record<string, any>) => Promise<unknown>;
  submitLabel?: string;
  backHref: string;
}) {
  const router = useRouter();
  const [form, setForm] = useState<Record<string, any>>({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded] = useState(!initial);

  useEffect(() => {
    // Initialise once: later changes to `fields` (e.g. a category added inline)
    // must not wipe what the editor has typed.
    if (initial && !loaded) {
      const f: Record<string, any> = { ...initial };
      // Convert ISO datetimes to datetime-local format
      for (const field of fields) {
        if (field.type === "datetime-local" && typeof f[field.name] === "string") {
          f[field.name] = f[field.name].slice(0, 16);
        }
        if (field.name === "tags" && Array.isArray(f.tags)) {
          f.tags = f.tags.join(", ");
        }
      }
      setForm(f);
      setLoaded(true);
    }
  }, [initial, fields, loaded]);

  async function submit(e: React.FormEvent, overrides?: Record<string, any>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const data: Record<string, any> = {};
      for (const field of fields) {
        let v = form[field.name];
        if (v === undefined) continue;
        if (field.type === "checkbox") v = Boolean(v);
        if (field.type === "number") v = v === "" ? undefined : Number(v);
        if (field.name === "tags" && typeof v === "string") {
          v = v.split(",").map((s) => s.trim()).filter(Boolean);
        }
        if (field.type === "datetime-local" && v) {
          v = new Date(v).toISOString();
        }
        data[field.name] = v === "" ? null : v;
      }
      await onSubmit({ ...data, ...overrides });
      router.push(backHref);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
      setLoading(false);
    }
  }

  if (!loaded) return <p className="text-stone-500">Loading…</p>;

  return (
    <div className="max-w-3xl">
      <PageHeader title={title} />
      <Card className="p-6">
        <form onSubmit={submit} className="space-y-5">
          {fields.map((f) => (
            <Field key={f.name} label={f.label} hint={f.hint}>
              {f.type === "textarea" ? (
                <Textarea rows={f.rows ?? 4} required={f.required} value={form[f.name] ?? ""}
                  onChange={(e) => setForm({ ...form, [f.name]: e.target.value })} />
              ) : f.type === "select" ? (
                <Select required={f.required} value={form[f.name] ?? ""}
                  onChange={(e) => setForm({ ...form, [f.name]: e.target.value || undefined })}>
                  <option value="">—</option>
                  {f.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </Select>
              ) : f.type === "media" ? (
                <MediaPicker value={form[f.name]} previewUrl={f.previewField ? form[f.previewField] : undefined}
                  onChange={(id, item) => setForm((prev) => ({ ...prev, [f.name]: id, ...(f.previewField ? { [f.previewField]: item?.url ?? null } : {}) }))} />
              ) : f.type === "image" ? (
                // Stores the image URL itself: pick or upload from the media library, or type a site path.
                <div className="space-y-2">
                  <MediaPicker value={null} previewUrl={form[f.name] || null}
                    onChange={(_id, item) => setForm((prev) => ({ ...prev, [f.name]: item?.url ?? "", ...(item && f.imageExtras ? f.imageExtras(item as never) : {}) }))} />
                  <Input value={form[f.name] ?? ""} placeholder="/images/… or https://…" required={f.required}
                    onChange={(e) => setForm({ ...form, [f.name]: e.target.value })} />
                </div>
              ) : f.type === "gallery" ? (
                // Stores the ordered media ids in `name`; `previewField` keeps the thumbnails.
                <GalleryPicker value={(f.previewField && form[f.previewField]) || []}
                  onChange={(items) => setForm((prev) => ({ ...prev, [f.name]: items.map((i) => i.id), ...(f.previewField ? { [f.previewField]: items } : {}) }))} />
              ) : f.type === "checkbox" ? (
                <input type="checkbox" checked={Boolean(form[f.name])}
                  onChange={(e) => setForm({ ...form, [f.name]: e.target.checked })}
                  className="h-4 w-4 rounded border-stone-300 text-dbc-green-700" />
              ) : (
                <Input type={f.type ?? "text"} required={f.required} value={form[f.name] ?? ""}
                  onChange={(e) => setForm({ ...form, [f.name]: e.target.value })} />
              )}
              {f.type === "select" && f.onCreateOption && (
                <CreateOption label={f.createLabel ?? "Add option"} create={f.onCreateOption}
                  onCreated={(o) => setForm((prev) => ({ ...prev, [f.name]: o.value }))} />
              )}
            </Field>
          ))}
          {error && <p className="text-sm text-red-600">{error}</p>}
          <div className="flex flex-wrap gap-3">
            {quickActions?.map((a) => (
              <Button
                key={a.label}
                type="button"
                variant={a.primary ? "default" : "outline"}
                loading={loading}
                onClick={(e) => submit(e, a.set)}
              >
                {a.label}
              </Button>
            ))}
            <Button type="submit" variant={quickActions?.length ? "outline" : "default"} loading={loading}>{submitLabel}</Button>
            <Button type="button" variant="ghost" onClick={() => router.back()}>Cancel</Button>
          </div>
        </form>
      </Card>
    </div>
  );
}

function CreateOption({ label, create, onCreated }: {
  label: string;
  create: (label: string) => Promise<{ value: string; label: string }>;
  onCreated: (o: { value: string; label: string }) => void;
}) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="mt-2 text-sm font-medium text-dbc-green-700 hover:underline">
        + {label}
      </button>
    );
  }
  async function add() {
    if (!name.trim()) return;
    setBusy(true);
    setError("");
    try {
      const o = await create(name.trim());
      onCreated(o);
      setName("");
      setOpen(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not create");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="mt-2 flex flex-wrap items-center gap-2">
      <Input aria-label={label} value={name} onChange={(e) => setName(e.target.value)} className="max-w-xs"
        onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); add(); } }} />
      <Button type="button" size="sm" loading={busy} onClick={add}>Add</Button>
      <Button type="button" size="sm" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
      {error && <p className="w-full text-sm text-red-600">{error}</p>}
    </div>
  );
}
