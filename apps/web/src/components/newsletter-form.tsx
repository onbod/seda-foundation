"use client";

import { useState } from "react";
import { api } from "@/lib/api";

export function NewsletterForm({
  dark = false,
  source = "homepage",
}: {
  dark?: boolean;
  /** Where the sign-up happened, stored with the subscriber. */
  source?: string;
}) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");

  async function subscribe(e: React.FormEvent) {
    e.preventDefault();
    if (!email) return;
    setStatus("loading");
    try {
      await api.newsletter.subscribe({ email, consent: true, source });
      setStatus("done");
      setEmail("");
    } catch {
      setStatus("error");
    }
  }

  if (status === "done") {
    return (
      <p role="status" className={`text-lg font-medium ${dark ? "text-white" : "text-dbc-green-800"}`}>
        Thank you. We will be in touch soon.
      </p>
    );
  }

  return (
    <form onSubmit={subscribe} className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
      <label htmlFor="newsletter-email" className="sr-only">Email address</label>
      <input
        id="newsletter-email"
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Email address"
        autoComplete="email"
        className={`w-full min-w-0 flex-1 px-5 py-4 text-base focus:outline-none focus:ring-2 ${
          dark
            ? "border border-white/30 bg-white/10 text-white placeholder:text-dbc-earth-200 focus:ring-dbc-gold-400"
            : "border border-stone-300 bg-white text-stone-900 placeholder:text-stone-400 focus:ring-dbc-green-600"
        }`}
      />
      <button
        type="submit"
        disabled={status === "loading"}
        className="shrink-0 bg-dbc-gold-500 px-8 py-4 text-base font-semibold text-dbc-green-950 transition-colors hover:bg-dbc-gold-400 disabled:opacity-60"
      >
        {status === "loading" ? "Subscribing" : "Submit"}
      </button>
      {status === "error" && (
        <p role="alert" className={`w-full text-sm ${dark ? "text-red-300" : "text-red-700"}`}>Something went wrong. Please try again.</p>
      )}
    </form>
  );
}
