"use client";

import { useRef, useState } from "react";
import { CheckCircle2, HandHeart, X } from "lucide-react";
import { api, friendlyError } from "@/lib/api";

/**
 * "Make a Pledge" button and form. A pledge is a promise to give later; there is
 * no online payment. Pledges are saved through POST /pledges and appear in the
 * CMS under Pledges.
 */

const FREQUENCIES = ["One-time", "Monthly", "Quarterly", "Annually"] as const;
const METHODS = ["Orange Money", "Afrimoney", "Bank transfer", "Not sure yet"] as const;
const CURRENCIES = ["SLE", "USD"] as const;

const EMPTY = {
  name: "",
  email: "",
  phone: "",
  amount: "",
  currency: "SLE",
  frequency: "One-time",
  method: "Not sure yet",
  date: "",
  message: "",
};

const inputCls =
  "w-full rounded-lg border border-stone-300 bg-[#ffffff] px-3.5 py-2.5 text-base text-seda-deep placeholder:text-stone-400 focus:border-[#19A65A] focus:outline-none focus:ring-2 focus:ring-[#19A65A]/25 dark:border-white/20 dark:bg-white/5 dark:text-white dark:placeholder:text-white/40";
/** Same field styling without the full width, for the currency picker. */
const currencyCls = `${inputCls.replace("w-full ", "")} w-24 shrink-0`;
const labelCls = "mb-1.5 block text-sm font-semibold text-seda-deep dark:text-white";

export function PledgeButton({ className = "btn btn-primary btn-lg", label = "Make a Pledge" }: { className?: string; label?: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [error, setError] = useState("");

  const set = (key: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  function open() {
    setStatus("idle");
    setError("");
    dialogRef.current?.showModal();
  }

  function close() {
    dialogRef.current?.close();
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setError("");
    try {
      await api.pledges.create({
        name: form.name,
        email: form.email,
        phone: form.phone || null,
        amount: Number(form.amount),
        currency: form.currency as (typeof CURRENCIES)[number],
        frequency: form.frequency as (typeof FREQUENCIES)[number],
        paymentMethod: form.method as (typeof METHODS)[number],
        expectedDate: form.date || null,
        message: form.message.trim() || null,
      });
      setStatus("done");
      setForm(EMPTY);
    } catch (err) {
      setStatus("error");
      setError(friendlyError(err));
    }
  }

  return (
    <>
      <button type="button" onClick={open} className={className}>
        <HandHeart aria-hidden="true" /> {label}
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby="pledge-title"
        onClick={(e) => {
          // Click on the backdrop (outside the panel) closes the dialog.
          if (e.target === dialogRef.current) close();
        }}
        className="m-auto w-[min(40rem,calc(100vw-2rem))] max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-2xl bg-[#ffffff] p-0 text-seda-deep shadow-2xl backdrop:bg-seda-deep/60 backdrop:backdrop-blur-sm dark:bg-seda-ink dark:text-white"
      >
        <div className="p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 id="pledge-title" className="font-serif text-2xl font-extrabold sm:text-3xl">
                Make a Pledge
              </h2>
              <p className="mt-1 text-stone-600 dark:text-white/75">
                Commit to supporting SEDA. We&apos;ll contact you to confirm and share how to complete your gift.
              </p>
            </div>
            <button
              type="button"
              onClick={close}
              aria-label="Close"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-seda-deep hover:bg-[#EEF6F1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seda-sky dark:text-white dark:hover:bg-white/10"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {status === "done" ? (
            <div className="mt-8 rounded-xl bg-[#EEF6F1] p-6 text-center dark:bg-white/[0.06]" role="status">
              <CheckCircle2 className="mx-auto h-12 w-12 text-[#19A65A] dark:text-seda-lime" aria-hidden="true" />
              <p className="mt-3 font-serif text-xl font-bold">Thank you for your pledge</p>
              <p className="mt-1 text-stone-600 dark:text-white/75">
                We&apos;ve received it and will be in touch shortly.
              </p>
              <button type="button" onClick={close} className="btn btn-primary btn-md mt-6">
                Close
              </button>
            </div>
          ) : (
            <form onSubmit={submit} className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="pl-name" className={labelCls}>Full name *</label>
                <input id="pl-name" required autoComplete="name" value={form.name} onChange={set("name")} className={inputCls} />
              </div>
              <div>
                <label htmlFor="pl-email" className={labelCls}>Email *</label>
                <input id="pl-email" type="email" required autoComplete="email" value={form.email} onChange={set("email")} className={inputCls} />
              </div>
              <div>
                <label htmlFor="pl-phone" className={labelCls}>Phone</label>
                <input id="pl-phone" type="tel" autoComplete="tel" value={form.phone} onChange={set("phone")} className={inputCls} />
              </div>
              <div>
                <label htmlFor="pl-amount" className={labelCls}>Pledge amount *</label>
                <div className="flex gap-2">
                  <select aria-label="Currency" value={form.currency} onChange={set("currency")} className={currencyCls}>
                    {CURRENCIES.map((c) => <option key={c}>{c}</option>)}
                  </select>
                  <input
                    id="pl-amount"
                    type="number"
                    inputMode="decimal"
                    min={1}
                    step="any"
                    required
                    value={form.amount}
                    onChange={set("amount")}
                    className={`${inputCls} min-w-0 flex-1`}
                  />
                </div>
              </div>
              <div>
                <label htmlFor="pl-frequency" className={labelCls}>Frequency</label>
                <select id="pl-frequency" value={form.frequency} onChange={set("frequency")} className={inputCls}>
                  {FREQUENCIES.map((f) => <option key={f}>{f}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="pl-method" className={labelCls}>Preferred payment method</label>
                <select id="pl-method" value={form.method} onChange={set("method")} className={inputCls}>
                  {METHODS.map((m) => <option key={m}>{m}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="pl-date" className={labelCls}>Expected date of payment</label>
                <input id="pl-date" type="date" value={form.date} onChange={set("date")} className={inputCls} />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="pl-message" className={labelCls}>Message (optional)</label>
                <textarea id="pl-message" rows={3} value={form.message} onChange={set("message")} className={inputCls} />
              </div>

              {status === "error" && (
                <p className="sm:col-span-2 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
                  {error}
                </p>
              )}

              <div className="sm:col-span-2 flex flex-wrap items-center justify-end gap-3 pt-2">
                <button type="button" onClick={close} className="btn btn-secondary btn-md">
                  Cancel
                </button>
                <button type="submit" disabled={status === "loading"} className="btn btn-primary btn-md">
                  {status === "loading" ? "Sending…" : "Submit Pledge"}
                </button>
              </div>
            </form>
          )}
        </div>
      </dialog>
    </>
  );
}
