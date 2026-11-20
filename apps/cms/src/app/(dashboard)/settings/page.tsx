"use client";

import { useEffect, useState } from "react";
import { settingsApi } from "@/lib/admin-api";
import { PageHeader } from "@/components/admin/page-header";
import { Button, Field, Input, Textarea, Card } from "@/components/admin/ui";

export default function SettingsPage() {
  const [form, setForm] = useState<any>({});
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    settingsApi.get().then((s) => {
      setForm({
        ...s,
        donationSuggestedAmounts: (s.donationSuggestedAmounts ?? []).join(", "),
        donationCurrencies: (s.donationCurrencies ?? []).join(", "),
        socialLinksText: Object.entries(s.socialLinks ?? {}).map(([k, v]) => `${k}: ${v}`).join("\n"),
      });
    }).catch(() => {});
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSaved(false);
    try {
      const socialLinks: Record<string, string> = {};
      for (const line of (form.socialLinksText ?? "").split("\n")) {
        const [k, v] = line.split(":").map((s: string) => s.trim());
        if (k && v) socialLinks[k] = v;
      }
      await settingsApi.update({
        ...form,
        socialLinks,
        donationSuggestedAmounts: String(form.donationSuggestedAmounts ?? "").split(",").map((s: string) => Number(s.trim())).filter(Boolean),
        donationCurrencies: String(form.donationCurrencies ?? "").split(",").map((s: string) => s.trim().toUpperCase()).filter(Boolean),
      });
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-3xl">
      <PageHeader title="Site Settings" description="Organisation details, contact info, SEO and donation defaults." />
      <Card className="p-6">
        <form onSubmit={submit} className="space-y-5">
          <Field label="Organisation name"><Input value={form.organisationName ?? ""} onChange={(e) => setForm({ ...form, organisationName: e.target.value })} /></Field>
          <Field label="Tagline"><Input value={form.tagline ?? ""} onChange={(e) => setForm({ ...form, tagline: e.target.value })} /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Email"><Input type="email" value={form.email ?? ""} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field>
            <Field label="Phone"><Input value={form.phone ?? ""} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></Field>
          </div>
          <Field label="Address"><Textarea rows={2} value={form.address ?? ""} onChange={(e) => setForm({ ...form, address: e.target.value })} /></Field>
          <Field label="SEO title"><Input value={form.seoTitle ?? ""} onChange={(e) => setForm({ ...form, seoTitle: e.target.value })} /></Field>
          <Field label="SEO description"><Textarea rows={2} value={form.seoDescription ?? ""} onChange={(e) => setForm({ ...form, seoDescription: e.target.value })} /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Suggested donation amounts" hint="Comma-separated, e.g. 10, 25, 50, 100">
              <Input value={form.donationSuggestedAmounts ?? ""} onChange={(e) => setForm({ ...form, donationSuggestedAmounts: e.target.value })} />
            </Field>
            <Field label="Donation currencies" hint="Comma-separated ISO codes"><Input value={form.donationCurrencies ?? ""} onChange={(e) => setForm({ ...form, donationCurrencies: e.target.value })} /></Field>
          </div>
          <Field label="Social links" hint="One per line: platform: https://…">
            <Textarea rows={4} value={form.socialLinksText ?? ""} onChange={(e) => setForm({ ...form, socialLinksText: e.target.value })} />
          </Field>
          {error && <p className="text-sm text-red-600">{error}</p>}
          {saved && <p className="text-sm text-emerald-600">Settings saved.</p>}
          <Button type="submit" loading={loading}>Save settings</Button>
        </form>
      </Card>
    </div>
  );
}
