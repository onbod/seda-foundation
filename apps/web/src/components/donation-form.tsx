"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { formatCurrency } from "@/lib/format";

interface Props {
  campaignId?: string | null;
  suggestedAmounts?: number[];
  currency?: string;
  campaignName?: string;
}

export function DonationForm({ campaignId, suggestedAmounts, currency = "USD", campaignName }: Props) {
  const amounts = suggestedAmounts && suggestedAmounts.length > 0 ? suggestedAmounts : [10, 25, 50, 100];
  const [amount, setAmount] = useState<number | "">(amounts[0] ?? 25);
  const [custom, setCustom] = useState(false);
  const [form, setForm] = useState({
    donorName: "",
    donorEmail: "",
    donorPhone: "",
    isAnonymous: false,
    message: "",
  });
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const value = typeof amount === "number" ? amount : Number(amount);
    if (!value || value <= 0) {
      setError("Please enter a valid donation amount.");
      setStatus("error");
      return;
    }
    setStatus("loading");
    setError("");
    try {
      const res = await api.donations.checkout({
        amount: value,
        currency,
        campaignId: campaignId ?? null,
        donorName: form.donorName,
        donorEmail: form.donorEmail,
        donorPhone: form.donorPhone || null,
        isAnonymous: form.isAnonymous,
        message: form.message || null,
        returnUrl: `${window.location.origin}/donate/thank-you`,
      });
      window.location.href = res.checkoutUrl;
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Could not start checkout. Please try again.");
    }
  }

  const inputCls =
    "w-full rounded-md border border-stone-300 bg-white px-4 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-dbc-green-600 focus:outline-none focus:ring-2 focus:ring-dbc-green-100";

  return (
    <form onSubmit={submit} className="space-y-6">
      <div>
        <p className="mb-3 text-sm font-semibold text-stone-800">Choose an amount</p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {amounts.map((a) => (
            <button
              key={a}
              type="button"
              onClick={() => {
                setAmount(a);
                setCustom(false);
              }}
              className={`rounded-md border-2 px-4 py-3 text-sm font-semibold transition-colors ${
                !custom && amount === a
                  ? "border-dbc-green-700 bg-dbc-green-50 text-dbc-green-800"
                  : "border-stone-200 text-stone-700 hover:border-dbc-green-400"
              }`}
            >
              {formatCurrency(a, currency)}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              setCustom(true);
              setAmount("");
            }}
            className={`rounded-md border-2 px-4 py-3 text-sm font-semibold transition-colors ${
              custom
                ? "border-dbc-green-700 bg-dbc-green-50 text-dbc-green-800"
                : "border-stone-200 text-stone-700 hover:border-dbc-green-400"
            }`}
          >
            Other
          </button>
        </div>
        {custom && (
          <div className="mt-3">
            <label htmlFor="don-amount" className="mb-1.5 block text-sm font-medium text-stone-700">
              Custom amount ({currency})
            </label>
            <input
              id="don-amount"
              type="number"
              min="1"
              step="0.01"
              required={custom}
              value={amount === "" ? "" : amount}
              onChange={(e) => setAmount(e.target.value === "" ? "" : Number(e.target.value))}
              className={inputCls}
              placeholder="0.00"
            />
          </div>
        )}
      </div>

      <div className="space-y-4">
        <div>
          <label htmlFor="don-name" className="mb-1.5 block text-sm font-medium text-stone-700">Full name *</label>
          <input id="don-name" required value={form.donorName} onChange={(e) => setForm({ ...form, donorName: e.target.value })} className={inputCls} autoComplete="name" />
        </div>
        <div>
          <label htmlFor="don-email" className="mb-1.5 block text-sm font-medium text-stone-700">Email *</label>
          <input id="don-email" type="email" required value={form.donorEmail} onChange={(e) => setForm({ ...form, donorEmail: e.target.value })} className={inputCls} autoComplete="email" />
        </div>
        <div>
          <label htmlFor="don-phone" className="mb-1.5 block text-sm font-medium text-stone-700">Phone</label>
          <input id="don-phone" type="tel" value={form.donorPhone} onChange={(e) => setForm({ ...form, donorPhone: e.target.value })} className={inputCls} autoComplete="tel" />
        </div>
        <div>
          <label htmlFor="don-message" className="mb-1.5 block text-sm font-medium text-stone-700">Message (optional)</label>
          <textarea id="don-message" rows={3} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className={inputCls} placeholder="A note of encouragement" />
        </div>
        <label className="flex items-center gap-3 text-sm text-stone-700">
          <input
            type="checkbox"
            checked={form.isAnonymous}
            onChange={(e) => setForm({ ...form, isAnonymous: e.target.checked })}
            className="h-4 w-4 rounded border-stone-300 text-dbc-green-700 focus:ring-dbc-green-500"
          />
          Make this donation anonymous
        </label>
      </div>

      {status === "error" && <p className="text-sm text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={status === "loading"}
        className="w-full rounded-md bg-dbc-green-700 px-6 py-4 text-base font-semibold text-white transition-colors hover:bg-dbc-green-800 disabled:opacity-60"
      >
        {status === "loading"
          ? "Redirecting to secure checkout…"
          : `Donate ${typeof amount === "number" && amount > 0 ? formatCurrency(amount, currency) : ""}`}
      </button>

      <p className="text-center text-xs text-stone-500">
        Payments are processed securely by Monime. You will be redirected to complete
your donation.
      </p>
    </form>
  );
}
