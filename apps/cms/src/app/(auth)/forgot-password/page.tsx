"use client";

import { useState } from "react";
import { authApi } from "@/lib/admin-api";
import Link from "next/link";
import { Heart } from "lucide-react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await authApi.forgotPassword(email);
      setSent(true);
    } finally {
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
          <h1 className="mt-4 font-serif text-2xl font-bold text-dbc-green-950">Reset password</h1>
        </div>
        {sent ? (
          <p className="text-center text-sm text-stone-600">
            If that email is registered, a reset link has been sent.
          </p>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <div>
              <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-stone-700">Email</label>
              <input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-md border border-stone-300 px-4 py-2.5 text-sm focus:border-dbc-green-600 focus:outline-none" />
            </div>
            <button type="submit" disabled={loading} className="w-full rounded-md bg-dbc-green-700 px-6 py-3 text-sm font-semibold text-white hover:bg-dbc-green-800 disabled:opacity-60">
              {loading ? "Sending…" : "Send reset link"}
            </button>
          </form>
        )}
        <p className="mt-6 text-center text-xs text-stone-400">
          <Link href="/login" className="hover:text-dbc-green-700">Back to sign in</Link>
        </p>
      </div>
    </div>
  );
}
