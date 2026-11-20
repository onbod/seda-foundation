"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { usersApi } from "@/lib/admin-api";
import { PageHeader } from "@/components/admin/page-header";
import { Button, Field, Input, Select } from "@/components/admin/ui";
import { Card } from "@/components/admin/ui";

const ROLES = ["SUPER_ADMIN", "ADMIN", "EDITOR", "FINANCE", "AUTHOR", "VIEWER"];

export default function NewUserPage() {
  const router = useRouter();
  const [form, setForm] = useState({ email: "", name: "", password: "", roles: ["VIEWER"] as string[], isActive: true });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await usersApi.create(form);
      router.push("/users");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create user");
      setLoading(false);
    }
  }

  return (
    <div className="max-w-2xl">
      <PageHeader title="New User" />
      <Card className="p-6">
        <form onSubmit={submit} className="space-y-4">
          <Field label="Name"><Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
          <Field label="Email"><Input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field>
          <Field label="Password" hint="Minimum 8 characters"><Input type="password" required minLength={8} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></Field>
          <Field label="Roles">
            <div className="flex flex-wrap gap-3">
              {ROLES.map((r) => (
                <label key={r} className="flex items-center gap-2 text-sm text-stone-700">
                  <input
                    type="checkbox"
                    checked={form.roles.includes(r)}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        roles: e.target.checked ? [...form.roles, r] : form.roles.filter((x) => x !== r),
                      })
                    }
                    className="h-4 w-4 rounded border-stone-300 text-dbc-green-700"
                  />
                  {r}
                </label>
              ))}
            </div>
          </Field>
          <label className="flex items-center gap-2 text-sm text-stone-700">
            <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} className="h-4 w-4 rounded border-stone-300 text-dbc-green-700" />
            Active
          </label>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <div className="flex gap-3">
            <Button type="submit" loading={loading}>Create user</Button>
            <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
