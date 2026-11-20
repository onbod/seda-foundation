"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/admin/page-header";
import { Button, Field, Input, Textarea, Select, Card } from "@/components/admin/ui";

export interface FieldDef {
  name: string;
  label: string;
  type?: "text" | "textarea" | "number" | "select" | "checkbox" | "email" | "url" | "datetime-local";
  options?: { value: string; label: string }[];
  required?: boolean;
  hint?: string;
  rows?: number;
}

export function EntityForm({
  title,
  fields,
  initial,
  onSubmit,
  submitLabel = "Save",
  backHref,
}: {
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
    if (initial) {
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
  }, [initial, fields]);

  async function submit(e: React.FormEvent) {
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
      await onSubmit(data);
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
              ) : f.type === "checkbox" ? (
                <input type="checkbox" checked={Boolean(form[f.name])}
                  onChange={(e) => setForm({ ...form, [f.name]: e.target.checked })}
                  className="h-4 w-4 rounded border-stone-300 text-dbc-green-700" />
              ) : (
                <Input type={f.type ?? "text"} required={f.required} value={form[f.name] ?? ""}
                  onChange={(e) => setForm({ ...form, [f.name]: e.target.value })} />
              )}
            </Field>
          ))}
          {error && <p className="text-sm text-red-600">{error}</p>}
          <div className="flex gap-3">
            <Button type="submit" loading={loading}>{submitLabel}</Button>
            <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
