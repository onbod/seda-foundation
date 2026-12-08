"use client";

import { useEffect, useState } from "react";
import { api, friendlyError } from "@/lib/api";
import { formatCurrency } from "@/lib/format";
import type { DonationType, SupportArea } from "@dbc/types";
import { SUPPORT_AREA_OPTIONS } from "@/lib/donation-types";

/** Wording that changes with what the gift is for. */
function copyFor(type: DonationType | undefined, area: SupportArea | null | undefined) {
  switch (type) {
    case "SPONSOR_CHILD":
      return {
        action: "Sponsor a child with",
        phoneLabel: "Phone (so we can reach you about the child's progress)",
        messagePlaceholder: "A note of encouragement for the child, or anything you'd like us to know",
        followUp: true,
      };
    case "SUPPORT_FAMILY":
      return {
        action: "Support a family with",
        phoneLabel: "Phone (so we can reach you about the family you support)",
        messagePlaceholder: "A note of encouragement for the family, or anything you'd like us to know",
        followUp: true,
      };
    case "SPECIFIC_NEED":
      return {
        action: "Give",
        suffix: area ? ` to ${SUPPORT_AREA_OPTIONS.find((o) => o.area === area)?.title ?? ""}` : "",
        phoneLabel: "Phone",
        messagePlaceholder: "Anything you'd like us to know about your gift",
        followUp: false,
      };
    default:
      return {
        action: "Donate",
        phoneLabel: "Phone",
        messagePlaceholder: "A note of encouragement",
        followUp: false,
      };
  }
}

interface Props {
  campaignId?: string | null;
  /** What a non-campaign gift is for. Defaults to GENERAL on the server. */
  donationType?: DonationType;
  supportArea?: SupportArea | null;
  suggestedAmounts?: number[];
  currency?: string;
  campaignName?: string;
}

export function DonationForm({
  campaignId,
  donationType,
  supportArea,
  suggestedAmounts,
  currency = "SLE",
  campaignName,
}: Props) {
  const amounts = suggestedAmounts && suggestedAmounts.length > 0 ? suggestedAmounts : [100, 250, 500, 1000];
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
  const copy = copyFor(campaignId ? undefined : donationType, supportArea);
  const amountText = typeof amount === "number" && amount > 0 ? formatCurrency(amount, currency) : "";

  // A new choice of type or programme answers the previous error.
  useEffect(() => {
    setStatus((s) => (s === "error" ? "idle" : s));
    setError("");
  }, [donationType, supportArea]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const value = typeof amount === "number" ? amount : Number(amount);
    if (!value || value <= 0) {
      setError("Please enter a valid donation amount.");
      setStatus("error");
      return;
    }
    if (donationType === "SPECIFIC_NEED" && !supportArea) {
      setError("Please choose which need or programme you would like to support.");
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
        donationType,
        supportArea: donationType === "SPECIFIC_NEED" ? supportArea ?? null : null,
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
      setError(friendlyError(err, "Could not start checkout. Please try again."));
    }
  }

  const inputCls =
    "w-full rounded-md border border-stone-300 bg-white px-4 py-3 text-base text-stone-900 placeholder:text-stone-400 focus:border-dbc-green-600 focus:outline-none focus:ring-2 focus:ring-dbc-green-100";

  return (
    <form onSubmit={submit} className="space-y-6">
      <div role="group" aria-labelledby="don-amount-label">
        <p id="don-amount-label" className="mb-3 text-sm font-semibold text-stone-800">Choose an amount</p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
          {amounts.map((a) => (
            <button
              key={a}
              type="button"
              aria-pressed={!custom && amount === a}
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
            aria-pressed={custom}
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
          <label htmlFor="don-name" className="mb-1.5 block text-sm font-medium text-stone-700">Full name <span aria-hidden="true">*</span></label>
          <input id="don-name" required aria-required="true" value={form.donorName} onChange={(e) => setForm({ ...form, donorName: e.target.value })} className={inputCls} autoComplete="name" />
        </div>
        <div>
          <label htmlFor="don-email" className="mb-1.5 block text-sm font-medium text-stone-700">Email <span aria-hidden="true">*</span></label>
          <input id="don-email" type="email" required value={form.donorEmail} onChange={(e) => setForm({ ...form, donorEmail: e.target.value })} className={inputCls} autoComplete="email" />
        </div>
        <div>
          <label htmlFor="don-phone" className="mb-1.5 block text-sm font-medium text-stone-700">{copy.phoneLabel}</label>
          <input id="don-phone" type="tel" value={form.donorPhone} onChange={(e) => setForm({ ...form, donorPhone: e.target.value })} className={inputCls} autoComplete="tel" />
        </div>
        <div>
          <label htmlFor="don-message" className="mb-1.5 block text-sm font-medium text-stone-700">Message (optional)</label>
          <textarea id="don-message" rows={3} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className={inputCls} placeholder={copy.messagePlaceholder} />
        </div>
        <label className="flex min-h-[44px] cursor-pointer items-center gap-3 text-sm text-stone-700">
          <input
            type="checkbox"
            checked={form.isAnonymous}
            onChange={(e) => setForm({ ...form, isAnonymous: e.target.checked })}
            className="h-5 w-5 shrink-0 rounded border-stone-300 accent-dbc-green-700"
          />
          Make this donation anonymous
        </label>
        {copy.followUp && form.isAnonymous && (
          <p className="-mt-1 rounded-md bg-dbc-gold-300/30 px-4 py-3 text-sm leading-relaxed text-stone-700">
            Anonymous gifts hide your name and contact details from our team, so we won&apos;t be
            able to send you updates about the {donationType === "SPONSOR_CHILD" ? "child" : "family"}{" "}
            you support.
          </p>
        )}
      </div>

      {status === "error" && <p role="alert" className="text-sm text-red-700">{error}</p>}

      <button
        type="submit"
        disabled={status === "loading"}
        className="w-full rounded-md bg-dbc-green-700 px-6 py-4 text-base font-semibold text-white transition-colors hover:bg-dbc-green-800 disabled:opacity-60"
      >
        {status === "loading"
          ? "Redirecting to secure checkout…"
          : `${copy.action} ${amountText}${copy.suffix ?? ""}`.replace(/\s+/g, " ").trim()}
      </button>

      <p className="text-center text-xs text-stone-500">
        Payments are processed securely by Monime. You will be redirected to complete
your donation.
      </p>
    </form>
  );
}
