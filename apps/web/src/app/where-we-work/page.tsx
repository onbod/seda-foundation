import type { Metadata } from "next";
import { api } from "@/lib/api";
import { SectionHeading } from "@/components/ui/section-heading";
import { PageHero } from "@/components/ui/page-hero";
import { ImageFrame } from "@/components/ui/image-frame";
import { MapPin } from "lucide-react";
import type { CommunityDto } from "@dbc/types";

export const metadata: Metadata = {
  title: "Where We Work",
  description:
    "Dream Big for Children works with communities across Bo District, Sierra Leone.",
};

async function getCommunities(): Promise<CommunityDto[]> {
  try {
    const res = await api.communities.list();
    return res.items;
  } catch {
    return [];
  }
}

export default async function WhereWeWorkPage() {
  const communities = await getCommunities();

  return (
    <>
      <PageHero
        title="Where We Work"
        description="Our work is rooted in Bo District, Sierra Leone, alongside the communities who call it home."
      />

      <section className="bg-dbc-earth-50 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Our focus"
            title="Bo District, Sierra Leone"
            description="We currently focus our programmes on children and communities in Bo District."
          />
          <ImageFrame
            label="Map or landscape of Bo District"
            hint="/images/bo-district.jpg"
            aspect="aspect-[21/9]"
            className="mt-12"
          />

          {communities.length > 0 ? (
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {communities.map((c) => (
                <div key={c.id} className="overflow-hidden rounded-lg border border-stone-200 bg-white">
                  {c.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={c.imageUrl} alt={c.name} className="aspect-[16/9] w-full object-cover" />
                  ) : (
                    <div className="flex aspect-[16/9] items-center justify-center bg-dbc-green-100">
                      <MapPin className="h-10 w-10 text-dbc-green-400" />
                    </div>
                  )}
                  <div className="p-5">
                    <h3 className="font-serif text-lg font-semibold text-dbc-green-950">{c.name}</h3>
                    <p className="mt-1 text-xs font-medium uppercase tracking-wide text-dbc-green-600">
                      {c.district}
                    </p>
                    {c.description && (
                      <p className="mt-3 text-sm leading-relaxed text-stone-600">{c.description}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-12 rounded-xl border border-dbc-earth-200 bg-white p-10 text-center">
              <MapPin className="mx-auto h-10 w-10 text-dbc-green-500" />
              <h2 className="mt-4 font-serif text-2xl font-semibold text-dbc-green-950">
                Bo District, Sierra Leone
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-stone-600">
                We are currently focused on communities across Bo District. Community
                profiles and programme coverage details will be published here as our
                work grows.
              </p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
