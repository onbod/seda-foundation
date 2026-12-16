"use client";

/** Where an invited person accepts and creates their password (the token works like a password-reset token). */

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2, Eye, EyeOff, Loader2, Lock } from "lucide-react";
import { authApi } from "@/lib/admin-api";
import { ApiError } from "@/lib/api";
import { AUTH_BUTTON, AUTH_INPUT, AuthHeading, AuthShell } from "@/components/auth/auth-shell";

function AcceptForm() {
  const router = useRouter();
  // The emailed invitation link carries the token; it is never shown or typed.
  const token = useSearchParams().get("token") ?? "";
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (password.length < 8) return setError("Use at least 8 characters.");
    if (password !== confirm) return setError("The two passwords don't match.");
    setLoading(true);
    try {
      await authApi.resetPassword(token, password);
      setDone(true);
      setTimeout(() => router.replace("/login"), 2500);
    } catch (err) {
      setError(
        err instanceof ApiError && err.status === 400
          ? "This invitation is invalid or has expired. Ask the person who invited you to send a new one."
          : "We couldn't set up your account. Please try again shortly.",
      );
      setLoading(false);
    }
  }

  if (!token) {
    return (
      <>
        <AuthHeading title="Invitation link not valid" subtitle="Open the invitation link from your email. If it has expired, ask the person who invited you to send a new one." />
        <Link href="/login" className={`${AUTH_BUTTON} mt-9`}>
          Go to sign in <ArrowRight className="h-5 w-5" aria-hidden="true" />
        </Link>
      </>
    );
  }

  if (done) {
    return (
      <div>
        <CheckCircle2 className="h-12 w-12 text-[#19A65A]" strokeWidth={1.6} aria-hidden="true" />
        <AuthHeading title="Invitation accepted" subtitle="Your account is ready. Taking you to sign in…" />
      </div>
    );
  }

  return (
    <>
      <AuthHeading title="Accept your invitation" subtitle="You've been invited to the SEDA Foundation CMS. Create a password of at least 8 characters to finish." />
      <form onSubmit={submit} noValidate className="mt-9 space-y-6" aria-busy={loading}>
        {(["password", "confirm"] as const).map((name) => (
          <div key={name}>
            <label htmlFor={name} className="mb-2 block text-base font-bold text-stone-900">
              {name === "password" ? "Create a password" : "Confirm password"}
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-stone-500" aria-hidden="true" />
              <input
                id={name}
                type={show ? "text" : "password"}
                autoComplete="new-password"
                value={name === "password" ? password : confirm}
                onChange={(e) => (name === "password" ? setPassword : setConfirm)(e.target.value)}
                disabled={loading}
                className={`${AUTH_INPUT} pr-12`}
              />
              {name === "password" && (
                <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide passwords" : "Show passwords"} aria-pressed={show}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 text-stone-500 hover:text-[#063B2B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#19A65A]">
                  {show ? <Eye className="h-5 w-5" /> : <EyeOff className="h-5 w-5" />}
                </button>
              )}
            </div>
          </div>
        ))}
        <div role="alert" aria-live="assertive">
          {error && <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
        </div>
        <button type="submit" disabled={loading} className={AUTH_BUTTON}>
          {loading ? <><Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> Setting up…</> : <>Accept and create account <ArrowRight className="h-5 w-5" aria-hidden="true" /></>}
        </button>
      </form>
    </>
  );
}

export default function AcceptInvitePage() {
  return (
    <AuthShell>
      <Suspense>
        <AcceptForm />
      </Suspense>
      <Link href="/login" className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-[#063B2B] hover:text-[#19A65A] hover:underline">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to sign in
      </Link>
    </AuthShell>
  );
}
