"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { formatCurrency } from "@/lib/format";

interface Status {
  reference: string;
  status: string;
  amount: string;
  currency: string;
  campaignName: string | null;
}

export function ThankYouStatus() {
  const params = useSearchParams();
  const reference = params.get("reference") ?? params.get("orderId");
  const [status, setStatus] = useState<Status | null>(null);
  const [loading, setLoading] = useState(Boolean(reference));

  useEffect(() => {
    if (!reference) return;
    let cancelled = false;
    const poll = async () => {
      try {
        const res = await api.donations.status(reference);
        if (!cancelled) {
          setStatus(res);
          setLoading(false);
          // Keep polling briefly if still pending — webhook may lag.
          if (res.status === "PENDING" || res.status === "PROCESSING") {
            setTimeout(poll, 3000);
          }
        }
      } catch {
        if (!cancelled) setLoading(false);
      }
    };
    poll();
    return () => {
      cancelled = true;
    };
  }, [reference]);

  if (!reference) return null;

  const statusColor =
    status?.status === "SUCCESSFUL"
      ? "text-emerald-700"
      : status?.status === "FAILED" || status?.status === "CANCELLED"
        ? "text-red-700"
        : "text-amber-700";

  return (
    <div className="mx-auto mt-8 max-w-md rounded-lg border border-stone-200 bg-white p-5 text-left sm:p-6" aria-live="polite">
      {loading && <p className="text-sm text-stone-500">Confirming your donation…</p>}
      {status && (
        <>
          <p className={`text-sm font-semibold ${statusColor}`}>
            Status: {status.status}
          </p>
          <dl className="mt-3 space-y-1.5 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="shrink-0 text-stone-500">Reference</dt>
              <dd className="min-w-0 break-all text-right font-mono text-xs">{status.reference}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-stone-500">Amount</dt>
              <dd className="font-semibold">{formatCurrency(status.amount, status.currency)}</dd>
            </div>
            {status.campaignName && (
              <div className="flex justify-between gap-4">
                <dt className="shrink-0 text-stone-500">Campaign</dt>
                <dd className="min-w-0 text-right">{status.campaignName}</dd>
              </div>
            )}
          </dl>
          {status.status === "SUCCESSFUL" && (
            <p className="mt-4 text-sm text-emerald-700">
              A receipt has been sent to your email.
            </p>
          )}
          {(status.status === "PENDING" || status.status === "PROCESSING") && (
            <p className="mt-4 text-sm text-amber-700">
              Your payment is being confirmed. This page will update automatically.
            </p>
          )}
        </>
      )}
    </div>
  );
}
