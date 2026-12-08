"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Heart, Lock, Receipt, ShieldCheck } from "lucide-react";
import type { DonationType, SupportArea } from "@dbc/types";
import { DonationForm } from "@/components/donation-form";
import { DONATION_TYPE_OPTIONS, SUPPORT_AREA_OPTIONS } from "@/lib/donation-types";

function TypeIcon({ icon, selected }: { icon: string | null; selected: boolean }) {
  return (
    <div
      className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full transition-colors ${
        selected ? "bg-white" : "bg-dbc-green-50"
      }`}
    >
      {icon ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={icon} alt="" aria-hidden="true" className="h-9 w-9 object-contain" />
      ) : (
        <Heart className="h-6 w-6 text-dbc-green-700" fill="currentColor" aria-hidden="true" />
      )}
    </div>
  );
}

export function DonateExperience({
  initialType,
  initialArea,
  suggestedAmounts,
  currency,
}: {
  initialType: DonationType;
  initialArea: SupportArea | null;
  suggestedAmounts: number[];
  currency: string;
}) {
  const [type, setType] = useState<DonationType>(initialType);
  const [area, setArea] = useState<SupportArea | null>(initialArea);
  const selected = DONATION_TYPE_OPTIONS.find((o) => o.type === type) ?? DONATION_TYPE_OPTIONS[0]!;
  const selectedArea = SUPPORT_AREA_OPTIONS.find((o) => o.area === area);

  /** Keep the address bar in step so the page can be shared or refreshed. */
  function syncUrl(nextType: DonationType, nextArea: SupportArea | null) {
    const t = DONATION_TYPE_OPTIONS.find((o) => o.type === nextType);
    const a = SUPPORT_AREA_OPTIONS.find((o) => o.area === nextArea);
    const params = new URLSearchParams();
    if (t && t.type !== "GENERAL") params.set("type", t.slug);
    if (nextType === "SPECIFIC_NEED" && a) params.set("area", a.slug);
    const qs = params.toString();
    window.history.replaceState(null, "", `${window.location.pathname}${qs ? `?${qs}` : ""}#give`);
  }

  function chooseType(next: DonationType) {
    setType(next);
    syncUrl(next, area);
  }

  function chooseArea(next: SupportArea) {
    setArea(next);
    syncUrl(type, next);
  }

  return (
    <div id="give" className="scroll-mt-24">
      {/* ─── Step 1: choose a donation type ─────────────────────────── */}
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-sm font-semibold text-dbc-green-700">Step 1 of 2</p>
        <h2 className="mt-2 font-serif text-3xl/[1.15] text-dbc-green-950 sm:text-4xl/[1.15]">
          Choose how you&apos;d like to give
        </h2>
        <p className="mt-4 text-lg leading-relaxed text-stone-600">
          Every gift supports children in Bo District. Pick the kind of support that means most to
          you.
        </p>
      </div>

      <div
        role="radiogroup"
        aria-label="Donation type"
        className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
      >
        {DONATION_TYPE_OPTIONS.map((o) => {
          const isSelected = o.type === type;
          return (
            <button
              key={o.type}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => chooseType(o.type)}
              className={`relative flex h-full flex-col rounded-2xl border-2 p-6 text-left transition-all focus:outline-none focus-visible:ring-4 focus-visible:ring-dbc-green-200 ${
                isSelected
                  ? "border-dbc-green-700 bg-dbc-green-50 shadow-md"
                  : "border-stone-200 bg-white hover:-translate-y-0.5 hover:border-dbc-green-400 hover:shadow-md"
              }`}
            >
              <span
                className={`absolute right-4 top-4 flex h-6 w-6 items-center justify-center rounded-full border-2 transition-colors ${
                  isSelected
                    ? "border-dbc-green-700 bg-dbc-green-700 text-white"
                    : "border-stone-300 bg-white text-transparent"
                }`}
                aria-hidden="true"
              >
                <Check className="h-3.5 w-3.5" strokeWidth={3} />
              </span>
              <TypeIcon icon={o.icon} selected={isSelected} />
              <span className="mt-5 pr-6 font-serif text-lg font-semibold leading-snug text-dbc-green-950">
                {o.title}
              </span>
              <span className="mt-2 text-sm leading-relaxed text-stone-600">{o.summary}</span>
            </button>
          );
        })}
      </div>

      {/* ─── Step 2: summary + form ─────────────────────────────────── */}
      <div className="mt-16 grid gap-10 lg:grid-cols-5 lg:gap-12">
        <aside className="lg:col-span-2">
          <div className="rounded-2xl bg-dbc-green-950 p-8 text-white">
            <p className="text-sm font-semibold text-dbc-gold-300">You are giving to</p>
            <h3 className="mt-2 font-serif text-2xl font-bold leading-snug">
              {selected.title}
              {type === "SPECIFIC_NEED" && selectedArea && (
                <span className="block text-dbc-gold-300">{selectedArea.title}</span>
              )}
            </h3>
            <ul className="mt-6 space-y-3">
              {selected.covers.map((c) => (
                <li key={c} className="flex gap-3 text-sm leading-relaxed text-dbc-earth-100">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-dbc-gold-400" aria-hidden="true" />
                  {c}
                </li>
              ))}
            </ul>

            {type === "SPONSOR_CHILD" && (
              <div className="mt-8 rounded-xl bg-white/10 p-5 text-sm leading-relaxed text-dbc-earth-100">
                Want to be matched with a child and receive progress updates? Formal sponsorships
                start with an application form.
                <Link
                  href="/child-sponsorship"
                  className="mt-3 flex items-center gap-1.5 font-semibold text-dbc-gold-300 hover:text-dbc-gold-400"
                >
                  How child sponsorship works <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            )}
          </div>

          <div className="mt-8 space-y-5">
            {[
              {
                icon: ShieldCheck,
                title: "Secure payments",
                text: "All donations are processed securely through Monime, our trusted payment partner.",
              },
              {
                icon: Receipt,
                title: "Receipts on request",
                text: "Dream Big for Children is a registered nonprofit. Contact us for donation receipts and tax documentation.",
              },
              {
                icon: Lock,
                title: "Your choice is recorded",
                text: "The type of support you select is saved with your gift, so our team knows where you would like it to go.",
              },
            ].map((f) => (
              <div key={f.title} className="flex gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-dbc-green-100 text-dbc-green-700">
                  <f.icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h4 className="font-semibold text-dbc-green-950">{f.title}</h4>
                  <p className="mt-1 text-sm leading-relaxed text-stone-600">{f.text}</p>
                </div>
              </div>
            ))}
          </div>
        </aside>

        <div className="lg:col-span-3">
          <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
            <p className="text-sm font-semibold text-dbc-green-700">Step 2 of 2</p>
            <h3 className="mt-1 font-serif text-2xl font-bold text-dbc-green-950">
              Your donation
            </h3>

            {type === "SPECIFIC_NEED" && (
              <fieldset className="mt-6">
                <legend className="mb-3 text-sm font-semibold text-stone-800">
                  Which need or programme would you like to support?
                </legend>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {SUPPORT_AREA_OPTIONS.map((a) => {
                    const isSelected = a.area === area;
                    return (
                      <button
                        key={a.area}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => chooseArea(a.area)}
                        className={`flex flex-col items-center gap-2 rounded-xl border-2 px-3 py-4 text-center text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-4 focus-visible:ring-dbc-green-200 ${
                          isSelected
                            ? "border-dbc-green-700 bg-dbc-green-50 text-dbc-green-800"
                            : "border-stone-200 text-stone-700 hover:border-dbc-green-400"
                        }`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={a.icon} alt="" aria-hidden="true" className="h-9 w-9 object-contain" />
                        {a.title}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            )}

            <div className="mt-6 border-t border-stone-200 pt-6">
              <DonationForm
                donationType={type}
                supportArea={area}
                suggestedAmounts={suggestedAmounts}
                currency={currency}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
