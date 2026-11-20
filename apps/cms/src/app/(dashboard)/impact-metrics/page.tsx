"use client";

import { useCallback, useEffect, useState } from "react";
import { impactApi } from "@/lib/admin-api";
import { PageHeader, StatusBadge } from "@/components/admin/page-header";
import { Button, Card, Field, Input, Textarea } from "@/components/admin/ui";
import { CrudList } from "@/components/admin/crud-list";

export default function ImpactMetricsPage() {
  const [editing, setEditing] = useState<any | null>(null);
  const [form, setForm] = useState({ label: "", value: "", description: "", icon: "", displayOrder: 0, isActive: true });
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const fields = [
    { name: "label", label: "Label", required: true },
    { name: "value", label: "Value", required: true, hint: "e.g. 1,200 or 98%" },
    { name: "description", label: "Description", type: "textarea" as const, rows: 2 },
    { name: "icon", label: "Icon" },
    { name: "displayOrder", label: "Display order", type: "number" as const },
    { name: "isActive", label: "Active", type: "checkbox" as const },
  ];

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    try {
      if (editing?.id) await impactApi.update(editing.id, form);
      else await impactApi.create(form);
      setEditing(null);
      setForm({ label: "", value: "", description: "", icon: "", displayOrder: 0, isActive: true });
      setReloadKey((k) => k + 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    }
  }

  return (
    <div>
      <PageHeader title="Impact Metrics" description="Numbers shown on the public impact section." />
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-6 lg:col-span-1">
          <h2 className="mb-4 font-semibold">{editing ? "Edit metric" : "Add metric"}</h2>
          <form onSubmit={save} className="space-y-4">
            {fields.map((f) => (
              <Field key={f.name} label={f.label}>
                {f.type === "textarea" ? (
                  <Textarea rows={f.rows ?? 3} value={(form as any)[f.name] ?? ""} onChange={(e) => setForm({ ...form, [f.name]: e.target.value })} />
                ) : f.type === "checkbox" ? (
                  <input type="checkbox" checked={Boolean((form as any)[f.name])} onChange={(e) => setForm({ ...form, [f.name]: e.target.checked })} className="h-4 w-4 rounded border-stone-300 text-dbc-green-700" />
                ) : (
                  <Input type={f.type === "number" ? "number" : "text"} value={(form as any)[f.name] ?? ""} onChange={(e) => setForm({ ...form, [f.name]: f.type === "number" ? Number(e.target.value) : e.target.value })} />
                )}
              </Field>
            ))}
            {error && <p className="text-sm text-red-600">{error}</p>}
            <div className="flex gap-2">
              <Button type="submit" size="sm">{editing ? "Update" : "Add"}</Button>
              {editing && <Button type="button" size="sm" variant="outline" onClick={() => setEditing(null)}>Cancel</Button>}
            </div>
          </form>
        </Card>
        <div className="lg:col-span-2">
          <ImpactList reloadKey={reloadKey} onEdit={(m) => { setEditing(m); setForm({ label: m.label, value: m.value, description: m.description ?? "", icon: m.icon ?? "", displayOrder: m.displayOrder, isActive: m.isActive }); }} />
        </div>
      </div>
    </div>
  );
}

function ImpactList({ reloadKey, onEdit }: { reloadKey: number; onEdit: (m: any) => void }) {
  const [items, setItems] = useState<any[]>([]);
  const load = useCallback(() => impactApi.list().then(setItems).catch(() => {}), []);
  useEffect(() => { load(); }, [load, reloadKey]);
  return (
    <div className="space-y-3">
      {items.length === 0 && <p className="text-sm text-stone-500">No metrics yet.</p>}
      {items.map((m) => (
        <Card key={m.id} className="flex items-center justify-between p-4">
          <div>
            <p className="text-2xl font-bold text-dbc-green-800">{m.value}</p>
            <p className="text-sm font-medium text-stone-800">{m.label}</p>
            {m.description && <p className="mt-1 text-xs text-stone-500">{m.description}</p>}
          </div>
          <div className="flex items-center gap-2">
            <StatusBadge status={m.isActive ? "ACTIVE" : "ARCHIVED"} />
            <Button size="sm" variant="outline" onClick={() => onEdit(m)}>Edit</Button>
            <Button size="sm" variant="danger" onClick={async () => { if (confirm("Delete?")) { await impactApi.remove(m.id); load(); } }}>Delete</Button>
          </div>
        </Card>
      ))}
    </div>
  );
}
