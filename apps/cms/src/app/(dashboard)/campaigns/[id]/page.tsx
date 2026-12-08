"use client";

import { useEffect, useState } from "react";
import { campaignsApi } from "@/lib/admin-api";
import { PageHeader, StatusBadge, StatCard } from "@/components/admin/page-header";
import { Button, Card, Field, Input, Textarea, Select } from "@/components/admin/ui";
import { formatCurrency, formatDate, campaignProgress } from "@/lib/format";

export default function CampaignDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const [id, setId] = useState("");
  const [c, setC] = useState<any>(null);
  const [updateForm, setUpdateForm] = useState({ title: "", body: "" });
  const [error, setError] = useState("");

  useEffect(() => {
    params.then((p) => {
      setId(p.id);
      campaignsApi.get(p.id).then(setC).catch((e) => setError(e.message));
    });
  }, [params]);

  async function reload() {
    const fresh = await campaignsApi.get(id);
    setC(fresh);
  }

  async function setStatus(status: string) {
    await campaignsApi.setStatus(id, status);
    reload();
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const fd = new FormData(e.target as HTMLFormElement);
    await campaignsApi.update(id, {
      name: fd.get("name"),
      slug: fd.get("slug") || undefined,
      shortDescription: fd.get("shortDescription") || null,
      description: fd.get("description") || null,
      goalAmount: String(fd.get("goalAmount")),
      currency: String(fd.get("currency") || "SLE"),
      suggestedAmounts: String(fd.get("suggestedAmounts") || "").split(",").map((s) => Number(s.trim())).filter(Boolean),
      status: fd.get("status"),
      isFeatured: fd.get("isFeatured") === "on",
    });
    reload();
  }

  async function addUpdate(e: React.FormEvent) {
    e.preventDefault();
    if (!updateForm.title || !updateForm.body) return;
    await campaignsApi.addUpdate(id, updateForm);
    setUpdateForm({ title: "", body: "" });
    reload();
  }

  if (error) return <p className="text-red-600">{error}</p>;
  if (!c) return <p className="text-stone-500">Loading…</p>;

  const raised = Number(c.raisedAmount ?? 0);
  const goal = Number(c.goalAmount ?? 0);
  const pct = campaignProgress(raised, goal);

  return (
    <div>
      <PageHeader
        title={c.name}
        description={`/${c.slug}`}
        actions={<StatusBadge status={c.status} />}
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard label="Raised" value={formatCurrency(raised, c.currency)} />
            <StatCard label="Goal" value={formatCurrency(goal, c.currency)} />
            <StatCard label="Supporters" value={c.supporterCount ?? 0} />
          </div>
          <Card className="p-6">
            <div className="h-3 rounded-full bg-stone-200">
              <div className="h-full rounded-full bg-dbc-green-600" style={{ width: `${pct}%` }} />
            </div>
            <p className="mt-2 text-sm text-stone-500">{pct}% funded</p>
          </Card>

          <Card className="p-6">
            <h2 className="mb-4 font-semibold text-stone-900">Edit campaign</h2>
            <form onSubmit={save} className="space-y-4">
              <Field label="Name"><Input name="name" required defaultValue={c.name} /></Field>
              <Field label="Slug"><Input name="slug" defaultValue={c.slug} /></Field>
              <Field label="Short description"><Textarea name="shortDescription" rows={2} defaultValue={c.shortDescription ?? ""} /></Field>
              <Field label="Description (HTML)"><Textarea name="description" rows={8} defaultValue={c.description ?? ""} /></Field>
              <div className="grid gap-4 sm:grid-cols-3">
                <Field label="Goal"><Input name="goalAmount" required defaultValue={c.goalAmount} /></Field>
                <Field label="Currency"><Input name="currency" required defaultValue={c.currency} /></Field>
                <Field label="Suggested amounts" hint="Comma-separated"><Input name="suggestedAmounts" defaultValue={(c.suggestedAmounts ?? []).join(", ")} /></Field>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Status">
                  <Select name="status" defaultValue={c.status}>
                    {["DRAFT", "ACTIVE", "PAUSED", "COMPLETED", "ARCHIVED"].map((s) => <option key={s} value={s}>{s}</option>)}
                  </Select>
                </Field>
                <label className="mt-7 flex items-center gap-2 text-sm text-stone-700">
                  <input type="checkbox" name="isFeatured" defaultChecked={c.isFeatured} className="h-4 w-4 rounded border-stone-300 text-dbc-green-700" /> Featured
                </label>
              </div>
              <Button type="submit">Save changes</Button>
            </form>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="p-6">
            <h2 className="mb-3 font-semibold text-stone-900">Status actions</h2>
            <div className="flex flex-wrap gap-2">
              {c.status !== "ACTIVE" && <Button size="sm" onClick={() => setStatus("ACTIVE")}>Activate</Button>}
              {c.status === "ACTIVE" && <Button size="sm" variant="secondary" onClick={() => setStatus("PAUSED")}>Pause</Button>}
              {c.status !== "COMPLETED" && <Button size="sm" variant="outline" onClick={() => setStatus("COMPLETED")}>Complete</Button>}
              {c.status !== "ARCHIVED" && <Button size="sm" variant="danger" onClick={() => setStatus("ARCHIVED")}>Archive</Button>}
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="mb-3 font-semibold text-stone-900">Updates</h2>
            <form onSubmit={addUpdate} className="space-y-3">
              <Input placeholder="Update title" value={updateForm.title} onChange={(e) => setUpdateForm({ ...updateForm, title: e.target.value })} />
              <Textarea placeholder="Update body (HTML)" rows={3} value={updateForm.body} onChange={(e) => setUpdateForm({ ...updateForm, body: e.target.value })} />
              <Button type="submit" size="sm">Post update</Button>
            </form>
            <div className="mt-4 space-y-3">
              {(c.updates ?? []).map((u: any) => (
                <div key={u.id} className="rounded border border-stone-200 p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-medium">{u.title}</p>
                      <p className="text-xs text-stone-400">{formatDate(u.publishedAt)}</p>
                    </div>
                    <button className="text-xs text-red-600 hover:underline" onClick={async () => { await campaignsApi.deleteUpdate(u.id); reload(); }}>Delete</button>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="mb-3 font-semibold text-stone-900">Recent donations</h2>
            <div className="space-y-2">
              {(c.recentDonations ?? []).length === 0 && <p className="text-sm text-stone-500">None yet.</p>}
              {(c.recentDonations ?? []).slice(0, 10).map((d: any) => (
                <div key={d.id} className="flex items-center justify-between text-sm">
                  <span className="text-stone-600">{formatDate(d.createdAt)}</span>
                  <span className="font-medium">{formatCurrency(d.amount, d.currency)}</span>
                  <StatusBadge status={d.status} />
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
