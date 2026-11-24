import type { Metadata } from "next";
import { api } from "@/lib/api";
import { SectionHeading } from "@/components/ui/section-heading";
import { PageHero } from "@/components/ui/page-hero";
import { DonationForm } from "@/components/donation-form";
import { ShieldCheck, Heart, Clock } from "lucide-react";
import type { SiteSettingsDto } from "@dbc/types";

export const metadata: Metadata = {
  title: "Donate",
  description:
    "Support Dream Big for Children's work with children and communities in Bo District, Sierra Leone.",
};

async function getSettings(): Promise<SiteSettingsDto | null> {
  try {
    return await api.settings.public();
  } catch {
    return null;
  }
}

export default async function DonatePage() {
  const settings = await getSettings();
  const suggested = settings?.donationSuggestedAmounts?.length
    ? settings.donationSuggestedAmounts
    : [10, 25, 50, 100];
  const currency = settings?.donationCurrencies?.[0] ?? "USD";

  return (
    <>
      <PageHero
        title="Donate Here!"
        description="Your donation helps children in Bo District learn, stay safe and build better futures. Every amount makes a difference."
      />

      <section className="bg-dbc-earth-50 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-5">
            <div className="lg:col-span-2">
              <SectionHeading
                eyebrow="Why give"
                title="Your gift changes lives"
              />
              <div className="mt-8 space-y-6">
                {[
                  {
                    icon: Heart,
                    title: "Direct impact",
                    text: "Your donation supports education, protection, health and empowerment programmes on the ground.",
                  },
                  {
                    icon: ShieldCheck,
                    title: "Secure payments",
                    text: "All donations are processed securely through Monime, our trusted payment partner.",
                  },
                  {
                    icon: Clock,
                    title: "Tax-deductible",
                    text: "Dream Big for Children is a registered nonprofit. Contact us for donation receipts and tax documentation.",
                  },
                ].map((f) => (
                  <div key={f.title} className="flex gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-dbc-green-100 text-dbc-green-700">
                      <f.icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-dbc-green-950">{f.title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-stone-600">{f.text}</p>
                    </div>
                  </div>
                ))}
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/Donation101.jpg"
                alt="Children your gift supports"
                className="mt-10 w-full rounded-xl bg-dbc-earth-50 object-contain"
              />
            </div>
            <div className="lg:col-span-3">
              <div className="rounded-xl border border-stone-200 bg-white p-8 shadow-sm">
                <DonationForm suggestedAmounts={suggested} currency={currency} />
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
