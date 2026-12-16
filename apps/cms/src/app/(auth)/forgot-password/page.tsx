"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Loader2, Mail, MailCheck } from "lucide-react";
import { authApi } from "@/lib/admin-api";
import { ApiError } from "@/lib/api";
import { AUTH_BUTTON, AUTH_INPUT, AuthHeading, AuthShell } from "@/components/auth/auth-shell";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!EMAIL_RE.test(email.trim())) {
      setError("Enter a valid email address.");
      return;
    }
    setLoading(true);
    try {
      await authApi.forgotPassword(email.trim());
      setSent(true);
    } catch (err) {
      // The API answers the same for every email, so any error here is a
      // connection or rate-limit problem, never "no such account".
      setError(
        err instanceof ApiError && err.status === 429
          ? "Too many requests. Please wait a minute and try again."
          : "We couldn't send the request. Please try again shortly.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell>
      {sent ? (
        <div>
          <MailCheck className="h-12 w-12 text-[#19A65A]" strokeWidth={1.6} aria-hidden="true" />
          <AuthHeading title="Check your email" subtitle="If that email has a SEDA CMS account, we've sent a link to reset the password." />
          <p className="mt-4 text-sm text-stone-600">The link expires in 1 hour. Check your spam folder if it doesn't arrive.</p>
        </div>
      ) : (
        <>
          <AuthHeading title="Reset password" subtitle="Enter your email and we'll send you a reset link." />
          <form onSubmit={submit} noValidate className="mt-9 space-y-6" aria-busy={loading}>
            <div>
              <label htmlFor="email" className="mb-2 block text-base font-bold text-stone-900">Email Address</label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-stone-500" aria-hidden="true" />
                <input id="email" type="email" autoComplete="username" inputMode="email" placeholder="Enter your email address"
                  value={email} onChange={(e) => setEmail(e.target.value)} disabled={loading} className={AUTH_INPUT} />
              </div>
            </div>
            <div role="alert" aria-live="assertive">
              {error && <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
            </div>
            <button type="submit" disabled={loading} className={AUTH_BUTTON}>
              {loading ? <><Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> Sending…</> : <>Send reset link <ArrowRight className="h-5 w-5" aria-hidden="true" /></>}
            </button>
          </form>
        </>
      )}
      <Link href="/login" className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-[#063B2B] hover:text-[#19A65A] hover:underline">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to sign in
      </Link>
    </AuthShell>
  );
}
