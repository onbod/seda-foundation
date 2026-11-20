"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { authApi } from "@/lib/admin-api";
import { Heart } from "lucide-react";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [token, setToken] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await authApi.resetPassword(token, password);
      setDone(true);
      setTimeout(() => router.push("/login"), 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Reset failed");
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-dbc-green-950 to-dbc-green-900 px-4">
      <div className="w-full max-w-md rounded-xl bg-white p-8 shadow-xl">
        <div className="mb-6 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-dbc-green-800 text-dbc-gold-300">
            <Heart className="h-5 w-5" fill="currentColor" />
          </div>
          <h1 className="mt-4 font-serif text-2xl font-bold text-dbc-green-950">Set new password</h1>
        </div>
        {done ? (
          <p className="text-center text-sm text-emerald-600">Password updated. Redirecting to sign in…</p>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-stone-700">Reset token</label>
              <input required value={token} onChange={(e) => setToken(e.target.value)} className="w-full rounded-md border border-stone-300 px-4 py-2.5 text-sm focus:border-dbc-green-600 focus:outline-none" placeholder="From email link" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-stone-700">New password</label>
              <input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-md border border-stone-300 px-4 py-2.5 text-sm focus:border-dbc-green-600 focus:outline-none" />
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <button type="submit" disabled={loading} className="w-full rounded-md bg-dbc-green-700 px-6 py-3 text-sm font-semibold text-white hover:bg-dbc-green-800 disabled:opacity-60">
              {loading ? "Updating…" : "Update password"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
