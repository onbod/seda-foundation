import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Users } from "lucide-react";
import { api } from "@/lib/api";
import { formatCurrency, formatDate, campaignProgress } from "@/lib/format";
import { DonationForm } from "@/components/donation-form";
import type { CampaignDto } from "@dbc/types";

async function getCampaign(slug: string): Promise<CampaignDto | null> {
  try {
    return await api.campaigns.bySlug(slug);
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ campaignSlug: string }>;
}): Promise<Metadata> {
  const { campaignSlug } = await params;
  const campaign = await getCampaign(campaignSlug);
  if (!campaign) return { title: "Campaign not found" };
  return {
    title: campaign.seoTitle ?? campaign.name,
    description: campaign.seoDescription ?? campaign.shortDescription ?? undefined,
    openGraph: {
      title: campaign.seoTitle ?? campaign.name,
      description: campaign.seoDescription ?? campaign.shortDescription ?? undefined,
      images: campaign.featuredImageUrl ? [campaign.featuredImageUrl] : undefined,
    },
  };
}

export default async function CampaignPage({
  params,
}: {
  params: Promise<{ campaignSlug: string }>;
}) {
  const { campaignSlug } = await params;
  const campaign = await getCampaign(campaignSlug);
  if (!campaign) notFound();

  const raised = Number(campaign.raisedAmount ?? 0);
  const goal = Number(campaign.goalAmount ?? 0);
  const pct = campaignProgress(raised, goal);
  const suggested = campaign.suggestedAmounts?.length ? campaign.suggestedAmounts : [10, 25, 50, 100];

  return (
    <>
      <section className="bg-dbc-green-950 py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Link href="/donate" className="inline-flex items-center gap-2 text-sm text-dbc-earth-200 hover:text-white">
            <ArrowLeft className="h-4 w-4" /> All campaigns
          </Link>
          <h1 className="mt-4 font-serif text-4xl font-bold sm:text-5xl">{campaign.name}</h1>
          {campaign.shortDescription && (
            <p className="mt-4 max-w-2xl text-lg text-dbc-earth-100">{campaign.shortDescription}</p>
          )}
        </div>
      </section>

      {campaign.featuredImageUrl && (
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={campaign.featuredImageUrl}
            alt={campaign.name}
            className="mt-8 aspect-[21/9] w-full rounded-xl object-cover"
          />
        </div>
      )}

      <section className="bg-dbc-earth-50 py-16">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-5 lg:px-8">
          <div className="lg:col-span-3">
            {campaign.description && (
              <div className="prose-dbc rounded-xl bg-white p-8" dangerouslySetInnerHTML={{ __html: campaign.description }} />
            )}

            {(campaign.startDate || campaign.endDate) && (
              <div className="mt-8 rounded-lg border border-stone-200 bg-white p-6 text-sm text-stone-600">
                {campaign.startDate && <p><strong>Starts:</strong> {formatDate(campaign.startDate)}</p>}
                {campaign.endDate && <p className="mt-1"><strong>Ends:</strong> {formatDate(campaign.endDate)}</p>}
              </div>
            )}

            {campaign.updates && campaign.updates.length > 0 && (
              <div className="mt-10">
                <h2 className="font-serif text-2xl font-bold text-dbc-green-950">Campaign updates</h2>
                <div className="mt-6 space-y-6">
                  {campaign.updates.map((u) => (
                    <article key={u.id} className="rounded-lg border border-stone-200 bg-white p-6">
                      <p className="text-xs font-medium uppercase tracking-wide text-dbc-green-600">
                        {formatDate(u.publishedAt)}
                      </p>
                      <h3 className="mt-2 font-serif text-lg font-semibold text-dbc-green-950">{u.title}</h3>
                      <div className="prose-dbc mt-3" dangerouslySetInnerHTML={{ __html: u.body }} />
                    </article>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-2">
            <div className="sticky top-24 rounded-xl border border-stone-200 bg-white p-8 shadow-sm">
              <div className="text-center">
                <p className="font-serif text-3xl font-bold text-dbc-green-800">
                  {formatCurrency(raised, campaign.currency)}
                </p>
                <p className="mt-1 text-sm text-stone-500">
                  raised of {formatCurrency(goal, campaign.currency)} goal
                </p>
                <div className="mt-4 h-3 overflow-hidden rounded-full bg-stone-200">
                  <div className="h-full rounded-full bg-dbc-green-600" style={{ width: `${pct}%` }} />
                </div>
                <p className="mt-2 text-sm font-semibold text-dbc-green-700">{pct}% funded</p>
                <p className="mt-3 flex items-center justify-center gap-1.5 text-sm text-stone-500">
                  <Users className="h-4 w-4" /> {campaign.supporterCount ?? 0} supporters
                </p>
              </div>
              <div className="mt-8">
                <DonationForm
                  campaignId={campaign.id}
                  suggestedAmounts={suggested}
                  currency={campaign.currency}
                  campaignName={campaign.name}
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
