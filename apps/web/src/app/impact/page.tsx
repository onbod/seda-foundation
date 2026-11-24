import type { Metadata } from "next";
import Link from "next/link";
import { api } from "@/lib/api";
import { SectionHeading } from "@/components/ui/section-heading";
import { PageHero } from "@/components/ui/page-hero";
import { ImageFrame } from "@/components/ui/image-frame";
import type { ImpactMetricDto } from "@dbc/types";

export const metadata: Metadata = {
  title: "Our Impact",
  description:
    "Verified impact of Dream Big for Children's work with children and communities in Bo District, Sierra Leone.",
};

async function getMetrics(): Promise<ImpactMetricDto[]> {
  try {
    return await api.impact.list();
  } catch {
    return [];
  }
}

export default async function ImpactPage() {
  const metrics = await getMetrics();

  return (
    <>
      <PageHero
        title="Our Impact"
        description="We measure what matters: children reached, families supported and communities strengthened."
      />

      <section className="bg-dbc-earth-50 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {metrics.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {metrics.map((m) => (
                <div key={m.id} className="rounded-lg bg-white p-8 text-center shadow-sm">
                  <p className="font-serif text-4xl font-bold text-dbc-green-800">{m.value}</p>
                  <p className="mt-2 text-sm font-semibold text-stone-800">{m.label}</p>
                  {m.description && (
                    <p className="mt-2 text-xs leading-relaxed text-stone-500">{m.description}</p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="mx-auto max-w-2xl text-center">
              <SectionHeading
                title="Impact figures coming soon"
                description="We're working to publish verified impact metrics from our programmes in Bo District. Check back soon or contact us to learn more."
              />
            </div>
          )}
        </div>
      </section>

      <section className="bg-white py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <ImageFrame
            label="Impact in the community"
            hint="/images/impact-community.jpg"
            aspect="aspect-[21/9]"
          />
        </div>
      </section>

      <section className="bg-white pb-20">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <h2 className="font-serif text-3xl font-bold text-dbc-green-950">Beyond the numbers</h2>
          <p className="mt-4 text-lg leading-relaxed text-stone-600">
            Impact isn't just statistics. It's a child who stays in school, a family
            that can afford healthcare, a young person who learns a trade. Our stories
            share what that looks like in real life.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link href="/stories" className="rounded-md bg-dbc-green-700 px-6 py-3 text-sm font-semibold text-white hover:bg-dbc-green-800">
              Read Our Stories
            </Link>
            <Link href="/donate" className="rounded-md border border-dbc-green-700 px-6 py-3 text-sm font-semibold text-dbc-green-700 hover:bg-dbc-green-50">
              Support Our Work
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
