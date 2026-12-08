"use client";

import { useState } from "react";
import { api, friendlyError } from "@/lib/api";

export function ContactForm() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", subject: "", message: "" });
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setError("");
    try {
      await api.contact.submit({
        name: form.name,
        email: form.email,
        phone: form.phone || undefined,
        subject: form.subject,
        message: form.message,
      });
      setStatus("done");
      setForm({ name: "", email: "", phone: "", subject: "", message: "" });
    } catch (err) {
      setStatus("error");
      setError(friendlyError(err));
    }
  }

  if (status === "done") {
    return (
      <div className="text-center" role="status">
        <h3 className="font-serif text-2xl font-semibold text-dbc-green-950">Message sent</h3>
        <p className="mt-3 text-stone-600">
          Thank you for reaching out. We'll get back to you soon.
        </p>
      </div>
    );
  }

  const inputCls =
    "w-full rounded-md border border-stone-300 bg-white px-4 py-3 text-base text-stone-900 placeholder:text-stone-400 focus:border-dbc-green-600 focus:outline-none focus:ring-2 focus:ring-dbc-green-100";

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="cf-name" className="mb-1.5 block text-sm font-medium text-stone-700">Name <span aria-hidden="true">*</span></label>
          <input id="cf-name" autoComplete="name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputCls} />
        </div>
        <div>
          <label htmlFor="cf-email" className="mb-1.5 block text-sm font-medium text-stone-700">Email <span aria-hidden="true">*</span></label>
          <input id="cf-email" type="email" autoComplete="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={inputCls} />
        </div>
      </div>
      <div>
        <label htmlFor="cf-phone" className="mb-1.5 block text-sm font-medium text-stone-700">Phone</label>
        <input id="cf-phone" type="tel" autoComplete="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={inputCls} />
      </div>
      <div>
        <label htmlFor="cf-subject" className="mb-1.5 block text-sm font-medium text-stone-700">Subject <span aria-hidden="true">*</span></label>
        <input id="cf-subject" required value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className={inputCls} />
      </div>
      <div>
        <label htmlFor="cf-message" className="mb-1.5 block text-sm font-medium text-stone-700">Message <span aria-hidden="true">*</span></label>
        <textarea id="cf-message" required rows={5} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className={inputCls} />
      </div>
      {status === "error" && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <button
        type="submit"
        disabled={status === "loading"}
        className="w-full rounded-md bg-dbc-green-700 px-6 py-3.5 text-base font-semibold text-white transition-colors hover:bg-dbc-green-800 disabled:opacity-60"
      >
        {status === "loading" ? "Sending…" : "Send Message"}
      </button>
    </form>
  );
}
