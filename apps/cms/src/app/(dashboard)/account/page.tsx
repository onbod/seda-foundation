"use client";

import { useState } from "react";
import { KeyRound, Mail, ShieldCheck } from "lucide-react";
import { authApi } from "@/lib/admin-api";
import { getDemoUser } from "@/lib/demo";
import { useAdminUser } from "@/components/admin/shell";
import { PageHeader } from "@/components/admin/page-header";
import { Button, Input } from "@/components/admin/ui";
import { ApiError } from "@/lib/api";

export default function AccountPage() {
  const user = useAdminUser();
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  if (!user) return null;

  async function sendReset() {
    setState("sending");
    try {
      await authApi.forgotPassword(user!.email);
      setState("sent");
    } catch {
      setState("error");
    }
  }

  const card = "rounded-2xl border border-seda-grey bg-white p-6 shadow-[0_1px_3px_rgba(3,39,30,0.06)]";

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="My Account" description="Your profile and sign-in security." />
      <section className={card} aria-labelledby="profile">
        <h2 id="profile" className="font-serif text-lg font-bold text-seda-forest">Profile</h2>
        <dl className="mt-4 grid gap-4 sm:grid-cols-2">
          <div><dt className="text-xs font-semibold uppercase tracking-wider text-stone-500">Name</dt><dd className="mt-1 text-seda-dark">{user.name}</dd></div>
          <div><dt className="text-xs font-semibold uppercase tracking-wider text-stone-500">Email</dt><dd className="mt-1 break-all text-seda-dark">{user.email}</dd></div>
          <div className="sm:col-span-2">
            <dt className="text-xs font-semibold uppercase tracking-wider text-stone-500">Roles</dt>
            <dd className="mt-1 flex flex-wrap gap-2">
              {user.roles.map((r) => (
                <span key={r} className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-seda-forest">
                  <ShieldCheck className="h-3.5 w-3.5" /> {r.replace(/_/g, " ")}
                </span>
              ))}
            </dd>
          </div>
        </dl>
        <p className="mt-4 text-sm text-stone-500">Name, email and roles are managed by an administrator under Users &amp; Roles.</p>
      </section>

      <section id="security" className={`${card} mt-6 scroll-mt-24`} aria-labelledby="security-title">
        <h2 id="security-title" className="flex items-center gap-2 font-serif text-lg font-bold text-seda-forest">
          <KeyRound className="h-5 w-5" /> Password &amp; security
        </h2>
        {getDemoUser() ? (
          <p className="mt-3 text-sm text-stone-500">Not available in the demo.</p>
        ) : (
          <ChangePasswordForm />
        )}
        <p className="mt-6 border-t border-seda-grey pt-5 text-sm text-stone-600">
          Forgotten your current password? We can email you a secure reset link instead.
        </p>
        {state === "sent" ? (
          <p role="status" className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-seda-forest">
            <Mail className="h-4 w-4" /> A reset link is on its way to {user.email}.
          </p>
        ) : (
          <>
            <Button className="mt-3" variant="outline" onClick={sendReset} loading={state === "sending"} disabled={!!getDemoUser()}>
              Email me a password reset link
            </Button>
            {state === "error" && <p role="alert" className="mt-3 text-sm text-red-700">The reset email couldn&rsquo;t be sent. Please try again.</p>}
          </>
        )}
      </section>
    </div>
  );
}

/** Change password with the current one; the API checks it before saving the new one. */
function ChangePasswordForm() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    if (next.length < 8) return setMsg({ ok: false, text: "The new password must be at least 8 characters." });
    if (next !== confirm) return setMsg({ ok: false, text: "The new passwords don't match." });
    if (next === current) return setMsg({ ok: false, text: "Choose a password different from the current one." });
    setBusy(true);
    try {
      await authApi.changePassword(current, next);
      setCurrent("");
      setNext("");
      setConfirm("");
      setMsg({ ok: true, text: "Password changed." });
    } catch (err) {
      setMsg({
        ok: false,
        text:
          err instanceof ApiError && err.status === 400 && /current password/i.test(err.message)
            ? "Your current password is incorrect."
            : err instanceof ApiError && err.status === 429
              ? "Too many attempts. Please wait a minute and try again."
              : "The password couldn't be changed. Please try again.",
      });
    } finally {
      setBusy(false);
    }
  }

  const label = "mb-1.5 block text-sm font-medium text-stone-700";
  return (
    <form onSubmit={submit} className="mt-4 grid gap-4 sm:max-w-md" noValidate>
      <div>
        <label htmlFor="pw-current" className={label}>Current password</label>
        <Input id="pw-current" type="password" autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} required />
      </div>
      <div>
        <label htmlFor="pw-new" className={label}>New password</label>
        <Input id="pw-new" type="password" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} required minLength={8} />
        <p className="mt-1 text-xs text-stone-500">At least 8 characters.</p>
      </div>
      <div>
        <label htmlFor="pw-confirm" className={label}>Confirm new password</label>
        <Input id="pw-confirm" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required />
      </div>
      <div role={msg?.ok ? "status" : "alert"}>
        {msg && (
          <p className={`rounded-xl px-4 py-3 text-sm ${msg.ok ? "bg-emerald-50 text-seda-forest" : "bg-red-50 text-red-800"}`}>{msg.text}</p>
        )}
      </div>
      <div>
        <Button type="submit" loading={busy} disabled={!current || !next || !confirm}>Change password</Button>
      </div>
    </form>
  );
}
