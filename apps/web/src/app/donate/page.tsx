import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site";
import { api } from "@/lib/api";
import { PageHero } from "@/components/ui/page-hero";
import { DonateExperience } from "@/components/donate-experience";
import { areaFromSlug, typeFromSlug } from "@/lib/donation-types";
import type { SiteSettingsDto } from "@dbc/types";

export const metadata: Metadata = pageMetadata({
  title: "Donate",
  description:
    "Support Dream Big for Children's work with children and communities in Bo District, Sierra Leone. Sponsor a child, support a family, or give to a specific need.",
  path: "/donate",
});

async function getSettings(): Promise<SiteSettingsDto | null> {
  try {
    return await api.settings.public();
  } catch {
    return null;
  }
}

export default async function DonatePage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; area?: string }>;
}) {
  const [settings, query] = await Promise.all([getSettings(), searchParams]);
  const suggested = settings?.donationSuggestedAmounts?.length
    ? settings.donationSuggestedAmounts
    : [100, 250, 500, 1000];
  const currency = settings?.donationCurrencies?.[0] ?? "SLE";
  const initialType = typeFromSlug(query.type);
  const initialArea = initialType === "SPECIFIC_NEED" ? areaFromSlug(query.area) : null;

  return (
    <>
      <PageHero
        title="Donation"
        description="Your donation helps children in Bo District learn, stay safe and build better futures. Every amount makes a difference."
        image={{ src: "/images/Donation101.jpg", position: "object-[50%_48%]" }}
      />

      <section className="bg-dbc-earth-50 py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <DonateExperience
            initialType={initialType}
            initialArea={initialArea}
            suggestedAmounts={suggested}
            currency={currency}
          />
        </div>
      </section>
    </>
  );
}
