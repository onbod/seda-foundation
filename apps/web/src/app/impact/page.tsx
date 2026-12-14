import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { pageMetadata } from "@/lib/site";
import { api } from "@/lib/api";
import { imageMeta } from "@/lib/images";
import { PageHero } from "@/components/ui/page-hero";
import type { ImpactMetricDto } from "@dbc/types";

export const metadata: Metadata = pageMetadata({
  title: "Our Impact in Sierra Leone",
  description:
    "The impact of SEDA's work across agriculture, education, energy, health and social services in communities in Sierra Leone.",
  path: "/impact",
});

async function getMetrics(): Promise<ImpactMetricDto[]> {
  try {
    return await api.impact.list();
  } catch {
    return [];
  }
}

/** Photographs linked to each focus area, shown at their natural proportions. */
const EVIDENCE = [
  { src: "/images/field/school-visit-group.jpg", caption: "Learning and skills", programme: "Education", href: "/our-work/education" },
  { src: "/images/focus-areas/agriculture.jpg", caption: "Agricultural livelihoods", programme: "Agriculture", href: "/our-work/agriculture" },
  { src: "/images/focus-areas/social-services.jpg", caption: "Community participation", programme: "Social Services", href: "/our-work/social-services" },
  { src: "/images/development/women-empowerment.jpg", caption: "Women's empowerment", programme: "Social Services", href: "/our-work/social-services" },
  { src: "/images/development/entrepreneurship.jpg", caption: "Rural enterprise", programme: "Agriculture", href: "/our-work/agriculture" },
];

/** Hand-balanced columns: each holds roughly the same photo height. */
const COLUMNS = [
  [EVIDENCE[0]!, EVIDENCE[4]!],
  [EVIDENCE[1]!],
  [EVIDENCE[2]!, EVIDENCE[3]!],
];

function EvidenceItem({ e }: { e: (typeof EVIDENCE)[number] }) {
  const m = imageMeta(e.src);
  return (
    <li className="mb-10">
      <Link href={e.href} className="group block">
        <figure>
          <div className="overflow-hidden bg-dbc-green-100">
            <Image
              src={e.src}
              alt={e.caption}
              width={m?.width ?? 1080}
              height={m?.height ?? 810}
              sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
              className="h-auto w-full transition-transform duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transition-none"
            />
          </div>
          <figcaption className="mt-3 flex items-start justify-between gap-4">
            <span className="text-sm leading-snug text-stone-600">{e.caption}</span>
            <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold uppercase tracking-[0.14em] text-dbc-green-700">
              {e.programme} <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </figcaption>
        </figure>
      </Link>
    </li>
  );
}

export default async function ImpactPage() {
  const metrics = await getMetrics();
  const [headline, ...others] = metrics;

  return (
    <>
      <PageHero
        title="Our Impact"
        description="How SEDA's work across Agriculture, Education, Energy, Health and Social Services makes a difference."
        image={{ src: "/images/hero/africa-landscape.jpg", position: "object-top" }}
      />

      {/* ─── Figures: one headline number, supporting figures beside it ─ */}
      <section className="bg-dbc-earth-50 py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {headline ? (
            <div className="grid gap-px overflow-hidden bg-stone-300 sm:grid-cols-2 lg:grid-cols-12">
              <div className="flex flex-col justify-between bg-dbc-green-950 p-8 text-white sm:col-span-2 sm:p-10 lg:col-span-6 lg:row-span-2">
                <div>
                  <p className="font-serif text-[clamp(4rem,2.5rem+6vw,8rem)] leading-none text-dbc-gold-400">{headline.value}</p>
                  <p className="mt-4 text-xl font-semibold">{headline.label}</p>
                  {headline.description && <p className="mt-3 max-w-md text-sm leading-relaxed text-dbc-earth-200">{headline.description}</p>}
                </div>
              </div>
              {others.map((m) => (
                <div key={m.id} className="bg-white p-8 lg:col-span-3">
                  <p className="font-serif text-5xl leading-none text-dbc-green-800">{m.value}</p>
                  <p className="mt-4 text-sm font-semibold text-stone-800">{m.label}</p>
                  {m.description && <p className="mt-2 text-sm leading-relaxed text-stone-600">{m.description}</p>}
                </div>
              ))}
            </div>
          ) : (
            <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-7">
                <h2 className="text-display-lg text-balance font-serif text-dbc-green-950">Impact figures coming soon</h2>
              </div>
              <p className="text-lg leading-relaxed text-stone-600 lg:col-span-5">
                We&apos;re working to publish verified impact metrics from our programmes. Check back soon or contact us to learn more.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* ─── Beyond the numbers: full-bleed photo with overlaid text ──── */}
      <section className="relative isolate flex min-h-[34rem] items-end overflow-hidden bg-dbc-green-950 text-white lg:min-h-[42rem]">
        <Image
          src="/images/field/community-gathering.jpg"
          alt="Parents, carers and pupils gathered for a SEDA Foundation community meeting"
          fill
          sizes="100vw"
          className="-z-10 object-cover object-[50%_40%]"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-dbc-green-950 via-dbc-green-950/70 to-transparent" aria-hidden="true" />
        <div className="mx-auto w-full max-w-7xl px-4 pb-14 pt-40 sm:px-6 sm:pb-20 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="text-display-lg text-balance font-serif">Beyond the numbers</h2>
            <p className="mt-5 text-base leading-relaxed text-dbc-earth-100 sm:text-lg">
              Impact isn&apos;t just statistics. It&apos;s a child who stays in school, a family
              that can afford healthcare, a young person who learns a trade. Our stories
              share what that looks like in real life.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link href="/stories" className="btn btn-primary btn-md">
                Read Our Stories
              </Link>
              <Link href="/donate" className="btn btn-secondary btn-md on-dark">
                Support Our Work
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Visual evidence: masonry gallery at natural proportions ──── */}
      <section className="bg-white py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-6">
              <h2 className="text-display-lg text-balance font-serif text-dbc-green-950">Our work in pictures</h2>
            </div>
          </div>
          {/* Desktop: three balanced columns, the middle one staggered.
              Smaller screens: a simple one- or two-column flow. */}
          <div className="mt-12 grid gap-x-6 sm:grid-cols-2 lg:grid-cols-3 lg:items-start">
            {COLUMNS.map((col, c) => (
              <ul key={c} className={`contents lg:block ${c === 1 ? "lg:mt-20" : ""}`}>
                {col.map((e) => (
                  <EvidenceItem key={e.src} e={e} />
                ))}
              </ul>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
