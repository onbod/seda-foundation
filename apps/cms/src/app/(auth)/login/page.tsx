"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";
import { authApi } from "@/lib/admin-api";
import { ApiError, refreshSession } from "@/lib/api";
import { DEMO_LOGIN_ENABLED, startDemoSession, type DemoRole } from "@/lib/demo";
import { AUTH_BUTTON, AUTH_INPUT, AuthHeading, AuthShell } from "@/components/auth/auth-shell";
import { BrandLoader, SIGNED_IN_FLAG } from "@/components/admin/brand-loader";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Only same-site CMS paths, never another site, as the page to return to. */
function safeNext(next: string | null): string {
  return next && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/login") ? next : "/dashboard";
}

function friendlyLoginError(err: unknown): string {
  if (err instanceof ApiError) {
    if (err.status === 429) return "Too many sign-in attempts. Please wait a minute and try again.";
    if (err.status === 401) return err.message || "Incorrect email or password";
    if (err.status === 400) return "Please enter a valid email address and password.";
  }
  if (err instanceof TypeError) return "Can't reach the server. Check your connection and try again.";
  return "Sign-in isn't available right now. Please try again shortly.";
}

function LoginForm() {
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next"));
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [loading, setLoading] = useState(false);
  // Signed in and on the way to the dashboard: show the full-screen loader.
  const [entering, setEntering] = useState(false);

  function enter(path: string, push = false) {
    try {
      sessionStorage.setItem(SIGNED_IN_FLAG, "1");
    } catch {}
    setEntering(true);
    if (push) router.push(path);
    else router.replace(path);
  }

  // Already signed in (or the session can be renewed): go straight in.
  useEffect(() => {
    let cancelled = false;
    refreshSession().then((ok) => {
      if (ok && !cancelled) enter(next);
    });
    return () => {
      cancelled = true;
    };
  }, [router, next]);

  function validate() {
    const errs: typeof fieldErrors = {};
    if (!email.trim()) errs.email = "Enter your email address.";
    else if (!EMAIL_RE.test(email.trim())) errs.email = "Enter a valid email address.";
    if (!password) errs.password = "Enter your password.";
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!validate()) return;
    setLoading(true);
    try {
      await authApi.login(email.trim(), password);
      enter(next);
    } catch (err) {
      setError(friendlyLoginError(err));
      setPassword("");
      setLoading(false);
    }
  }

  function demoLogin(role: DemoRole) {
    startDemoSession(role);
    enter("/dashboard", true);
  }

  return (
    <>
      {entering && <BrandLoader label="Signing you in…" />}
      <AuthHeading title="Welcome Back" subtitle="Sign in to access the SEDA CMS" />

      <form onSubmit={submit} noValidate className="mt-9 space-y-6" aria-busy={loading}>
        <div>
          <label htmlFor="email" className="mb-2 block text-base font-bold text-stone-900">Email Address</label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-stone-500" aria-hidden="true" />
            <input
              id="email"
              type="email"
              autoComplete="username"
              inputMode="email"
              placeholder="Enter your email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? "email-error" : undefined}
              className={AUTH_INPUT}
            />
          </div>
          {fieldErrors.email && <p id="email-error" className="mt-1.5 text-sm text-red-700">{fieldErrors.email}</p>}
        </div>

        <div>
          <label htmlFor="password" className="mb-2 block text-base font-bold text-stone-900">Password</label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-stone-500" aria-hidden="true" />
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby={fieldErrors.password ? "password-error" : undefined}
              className={`${AUTH_INPUT} pr-12`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 text-stone-500 hover:text-[#063B2B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#19A65A]"
            >
              {showPassword ? <Eye className="h-5 w-5" /> : <EyeOff className="h-5 w-5" />}
            </button>
          </div>
          {fieldErrors.password && <p id="password-error" className="mt-1.5 text-sm text-red-700">{fieldErrors.password}</p>}
          <div className="mt-3 text-right">
            <Link href="/forgot-password" className="text-sm font-semibold text-[#063B2B] hover:text-[#19A65A] hover:underline">
              Forgot your password?
            </Link>
          </div>
        </div>

        <div role="alert" aria-live="assertive">
          {error && <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
        </div>

        <button type="submit" disabled={loading} className={AUTH_BUTTON}>
          {loading ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> Signing in…
            </>
          ) : (
            <>
              Sign In <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </>
          )}
        </button>
      </form>

      {DEMO_LOGIN_ENABLED && (
        <div className="mt-8 border-t border-stone-200 pt-6">
          <p className="text-center text-xs font-semibold uppercase tracking-wider text-stone-500">Demo sign in</p>
          <div className="mt-3 grid grid-cols-2 gap-3">
            {(["admin", "staff"] as const).map((role) => (
              <button
                key={role}
                type="button"
                onClick={() => demoLogin(role)}
                className="rounded-xl border border-[#19A65A] px-4 py-2.5 text-sm font-semibold capitalize text-[#063B2B] hover:bg-[#F0F7F2]"
              >
                {role}
              </button>
            ))}
          </div>
          <p className="mt-2 text-center text-xs text-stone-500">Preview only: no access to real data.</p>
        </div>
      )}
    </>
  );
}

export default function LoginPage() {
  return (
    <AuthShell>
      <Suspense>
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
