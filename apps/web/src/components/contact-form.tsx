"use client";

import { useState } from "react";
import { CheckCircle2, ChevronDown, Mail, MessageCircle, Phone, Send, UserRound } from "lucide-react";
import { api, friendlyError } from "@/lib/api";

const SUBJECTS = [
  "General enquiry",
  "Partnership opportunity",
  "Volunteering and getting involved",
  "Donations and support",
  "Media enquiry",
  "Other",
];

const EMPTY = { name: "", email: "", phone: "", subject: "", message: "" };

export function ContactForm() {
  const [form, setForm] = useState(EMPTY);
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
      setForm(EMPTY);
    } catch (err) {
      setStatus("error");
      setError(friendlyError(err));
    }
  }

  if (status === "done") {
    return (
      <div className="flex flex-col items-center rounded-2xl bg-[#DDF3D0] px-6 py-10 text-center text-seda-deep" role="status">
        <CheckCircle2 className="h-12 w-12" aria-hidden="true" />
        <h3 className="mt-4 font-serif text-2xl font-extrabold">Message sent</h3>
        <p className="mt-2 text-base">Thank you for reaching out. We&apos;ll get back to you soon.</p>
        <button type="button" onClick={() => setStatus("idle")} className="mt-5 text-sm font-bold underline underline-offset-4">
          Send another message
        </button>
      </div>
    );
  }

  const field =
    "w-full rounded-xl border border-stone-300 bg-white py-3.5 pl-12 pr-4 text-base text-stone-900 placeholder:text-stone-500 focus:border-seda-green focus:outline-none focus:ring-2 focus:ring-seda-green/25";
  const label = "mb-2 block text-base font-bold text-seda-deep dark:text-white";
  const icon = "pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-stone-500";
  const req = <span className="text-red-600" aria-hidden="true"> *</span>;

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="cf-name" className={label}>Full Name{req}</label>
          <div className="relative">
            <UserRound className={icon} aria-hidden="true" />
            <input id="cf-name" autoComplete="name" required maxLength={200} placeholder="Enter your full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={field} />
          </div>
        </div>
        <div>
          <label htmlFor="cf-email" className={label}>Email Address{req}</label>
          <div className="relative">
            <Mail className={icon} aria-hidden="true" />
            <input id="cf-email" type="email" autoComplete="email" required placeholder="Enter your email address" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={field} />
          </div>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="cf-subject" className={label}>Subject{req}</label>
          <div className="relative">
            <select
              id="cf-subject"
              required
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              className={`${field} appearance-none !pl-4 pr-11 ${form.subject ? "" : "text-stone-500"}`}
            >
              <option value="" disabled>Select a subject</option>
              {SUBJECTS.map((s) => (
                <option key={s} value={s} className="text-stone-900">{s}</option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-seda-deep" aria-hidden="true" />
          </div>
        </div>
        <div>
          <label htmlFor="cf-phone" className={label}>
            Phone <span className="text-sm font-normal text-stone-600">(optional)</span>
          </label>
          <div className="relative">
            <Phone className={icon} aria-hidden="true" />
            <input id="cf-phone" type="tel" autoComplete="tel" maxLength={50} placeholder="Enter your phone number" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={field} />
          </div>
        </div>
      </div>

      <div>
        <label htmlFor="cf-message" className={label}>Message{req}</label>
        <div className="relative">
          <MessageCircle className="pointer-events-none absolute left-4 top-4 h-5 w-5 text-stone-500" aria-hidden="true" />
          <textarea id="cf-message" required rows={5} maxLength={10000} placeholder="Type your message here…" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className={`${field} resize-y`} />
        </div>
      </div>

      {status === "error" && <p role="alert" className="text-sm text-red-700">{error}</p>}

      <button
        type="submit"
        disabled={status === "loading"}
        className="inline-flex min-h-[56px] w-full items-center justify-center gap-3 rounded-xl bg-seda-lime px-6 text-lg font-bold text-seda-ink shadow-[0_10px_24px_rgba(143,234,32,0.35)] transition-colors hover:bg-[#A4F046] disabled:opacity-60"
      >
        <Send className="h-5 w-5" aria-hidden="true" />
        {status === "loading" ? "Sending…" : "Send Message"}
      </button>
    </form>
  );
}
