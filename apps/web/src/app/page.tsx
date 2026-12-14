import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Heart } from "lucide-react";
import { api } from "@/lib/api";
import { formatCurrency, formatDate, campaignProgress } from "@/lib/format";
import { HomeHero } from "@/components/home-hero";
import { AboutIntro } from "@/components/home/about-intro";
import { NewsletterForm } from "@/components/newsletter-form";
import { NewsSection } from "@/components/home/news-section";
import { BoardGrid } from "@/components/board-members";
import { VideoFeature } from "@/components/home/video-feature";
import { STATIC_NEWS } from "@/content/static-news";
import { DEFAULT_DESCRIPTION, DEFAULT_TITLE } from "@/lib/site";
import { listItems } from "@/lib/editorial-data";
import type { CampaignDto, ImpactMetricDto, PartnerDto } from "@dbc/types";

export const metadata: Metadata = {
  title: { absolute: DEFAULT_TITLE },
  description: DEFAULT_DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: { url: "/", title: DEFAULT_TITLE, description: DEFAULT_DESCRIPTION },
};

/**
 * Shown when the CMS has no active partners. Empty until SEDA confirms its
 * partners; the Partners section is hidden while there are none.
 */
const FALLBACK_PARTNERS: { name: string; logo: string; website: string | null }[] = [];

/** SEDA's five focus areas for the bento grid (copy from the focus area pages). */
const PROGRAMMES = {
  agriculture: {
    title: "Agriculture",
    href: "/our-work/agriculture",
    focus: "Strengthening agricultural livelihoods, food production and rural enterprise.",
    image: "/images/hero/seda-community-meeting.jpg",
    alt: "Community members and SEDA Foundation staff gathered behind a SEDA banner at a community meeting",
  },
  education: {
    title: "Education",
    href: "/our-work/education",
    focus: "Supporting learners, teachers and skills development so communities can build capacity.",
    image: "/images/field/pupils-with-staff.jpg",
    alt: "Pupils in green school uniforms gathered with a SEDA Foundation staff member outside their school",
  },
  socialServices: {
    title: "Social Services",
    href: "/our-work/social-services",
    focus: "Promoting community participation, social support and inclusion in local development.",
    image: "/images/field/community-address.jpg",
    alt: "A SEDA Foundation representative speaking to parents and pupils at a community gathering",
  },
  health: {
    title: "Health",
    href: "/our-work/health",
    focus: "Supporting community health, nutrition and access to care.",
    image: "/images/field/health-mother-baby.jpg",
    alt: "SEDA Foundation team members in branded caps meeting a mother and her baby",
  },
  energy: {
    title: "Energy",
    href: "/our-work/energy",
    focus: "Advancing renewable energy and community energy access as a foundation for development.",
    image: "/images/focus-areas/energy.jpg",
    alt: "Solar panels installed beside homes in a village",
  },
};

const HOW_WE_WORK = [
  {
    title: "Strengthening livelihoods",
    body: "We design and deliver programmes that strengthen the livelihoods of the communities we work with.",
    href: "/our-work",
    cta: "How we work",
  },
  {
    title: "Building capacity",
    body: "We build institutional and community capacity so progress can be led and sustained locally.",
    href: "/about#mission",
    cta: "Our mission",
  },
  {
    title: "Inclusive development",
    body: "We promote social and economic development that includes everyone in the communities where we operate.",
    href: "/about#values",
    cta: "Our values",
  },
  {
    title: "Partnership",
    body: "We work in partnership with organisations, institutions and communities that share our goals.",
    href: "/get-involved",
    cta: "Partner with us",
  },
];

const FALLBACK_IMG =
  "data:image/svg+xml," +
  encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='1200' height='800'><rect fill='#063B2B' width='1200' height='800'/><circle cx='600' cy='380' r='120' fill='#8FEA20' opacity='0.9'/><text x='600' y='700' fill='#EEF6F1' font-family='sans-serif' font-size='42' text-anchor='middle'>SEDA</text></svg>`,
  );

async function safe<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await fn();
  } catch {
    return fallback;
  }
}

type Paged<T> = { items: T[]; total: number; page: number; pageSize: number; totalPages: number };
const empty = <T,>(): Paged<T> => ({ items: [], total: 0, page: 1, pageSize: 0, totalPages: 0 });

/** A photo tile in the programmes bento grid. */
function ProgrammeTile({
  p,
  className,
  sizes,
  large = false,
}: {
  p: { title: string; href: string; focus: string; image: string; alt: string };
  className: string;
  sizes: string;
  large?: boolean;
}) {
  return (
    <Link
      href={p.href}
      className={`card-lift group relative isolate flex min-h-[18rem] flex-col justify-end overflow-hidden rounded-lg bg-[#0B2A1C] p-6 text-white sm:p-8 ${className}`}
    >
      <Image
        src={p.image}
        alt={p.alt}
        fill
        sizes={sizes}
        className="-z-10 object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#0B2A1C]/95 via-[#0B2A1C]/65 to-[#0B2A1C]/10" aria-hidden="true" />
      <h3 className={`text-balance font-serif leading-[1.05] ${large ? "text-[clamp(2rem,1.4rem+2.4vw,3.25rem)]" : "text-2xl sm:text-3xl"}`}>
        {p.title}
      </h3>
      <p className={`mt-3 max-w-md text-sm leading-relaxed text-white/85 ${large ? "sm:text-base" : ""}`}>{p.focus}</p>
      <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#8BE13B]">
        Explore <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
      </span>
    </Link>
  );
}

export default async function HomePage() {
  const [featuredNews, latestNews, campaigns, metrics, partnerRes] = await Promise.all([
    listItems("news", { featured: true, pageSize: 5 }),
    listItems("news", { pageSize: 8 }),
    safe(() => api.campaigns.list(), empty<CampaignDto>()),
    safe(() => api.impact.list(), [] as ImpactMetricDto[]),
    safe(() => api.partners.list(), empty<PartnerDto>()),
  ]);

  const cmsPartners = partnerRes.items
    .filter((p) => p.isActive && p.logoUrl)
    .sort((a, b) => a.displayOrder - b.displayOrder)
    .map((p) => ({ name: p.name, logo: p.logoUrl as string, website: p.website }));
  const partners = cmsPartners.length > 0 ? cmsPartners : FALLBACK_PARTNERS;

  const activeCampaigns = campaigns.items.filter((c) => c.status === "ACTIVE");
  return (
    <>
      {/* ─── 1. Hero ─────────────────────────────────────────────────── */}
      <HomeHero />

      {/* ─── 2. About SEDA: text, values and Africa-shaped photo collage ── */}
      <AboutIntro />

      {partners.length > 0 && (
      <section className="bg-dbc-earth-50 py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="font-serif text-3xl/[1.15] text-dbc-green-950 sm:text-4xl/[1.15]">
            Our Partners
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg leading-relaxed text-stone-600">
            We are grateful to the organisations that work alongside SEDA.
          </p>
          {/* Phones: logos side by side in a row of three, scaled down.
              Tablet and up: larger tiles that wrap and centre. */}
          <ul className="mt-10 grid grid-cols-3 items-center gap-3 sm:mt-12 sm:flex sm:flex-wrap sm:justify-center sm:gap-8 lg:gap-12">
            {partners.map((p) => {
              const logo = (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={p.logo}
                  alt={`${p.name} logo`}
                  loading="lazy"
                  decoding="async"
                  // multiply blends the logos' white JPG backgrounds into the section colour
                  className="max-h-16 w-auto max-w-full object-contain mix-blend-multiply min-[400px]:max-h-20 sm:max-h-28 lg:max-h-36"
                />
              );
              const tile =
                "flex h-20 w-full min-w-0 items-center justify-center min-[400px]:h-24 sm:h-32 sm:w-52 lg:h-40 lg:w-72";
              return (
                <li key={p.name} className="min-w-0">
                  {p.website ? (
                    <a
                      href={p.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={p.name}
                      className={`${tile} transition-opacity hover:opacity-80`}
                    >
                      {logo}
                    </a>
                  ) : (
                    <div title={p.name} className={tile}>
                      {logo}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </section>
      )}

      {/* ─── 4. Programmes: bento grid ────────────────────────────────── */}
      <section className="bg-white py-20 sm:py-28 lg:py-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <h2 className="text-display-lg text-balance font-serif text-[#0F3B2A] dark:text-white">
                Five focus areas for{" "}
                <span className="text-[#2F8F45] dark:text-[#8BE13B]">sustainable social and economic development.</span>
              </h2>
            </div>
            <Link
              href="/our-work"
              className="group inline-flex items-center gap-2 border-b border-current pb-1 text-sm font-semibold text-[#0F3B2A] transition-colors hover:text-dbc-green-700 dark:text-white"
            >
              All focus areas <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-12 grid gap-3 sm:grid-cols-2 sm:gap-4 lg:mt-16 lg:grid-cols-12 lg:grid-rows-[minmax(17rem,auto)_minmax(17rem,auto)_auto]">
            <ProgrammeTile
              p={PROGRAMMES.agriculture}
              large
              className="sm:col-span-2 sm:min-h-[26rem] lg:col-span-7 lg:row-span-2 lg:min-h-0"
              sizes="(min-width: 1024px) 58vw, 100vw"
            />
            <ProgrammeTile
              p={PROGRAMMES.education}
              className="lg:col-span-5"
              sizes="(min-width: 1024px) 42vw, (min-width: 640px) 50vw, 100vw"
            />
            <ProgrammeTile
              p={PROGRAMMES.socialServices}
              className="lg:col-span-5"
              sizes="(min-width: 1024px) 42vw, (min-width: 640px) 50vw, 100vw"
            />
            <ProgrammeTile
              p={PROGRAMMES.energy}
              className="lg:col-span-4"
              sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            />
            <ProgrammeTile
              p={PROGRAMMES.health}
              className="lg:col-span-4"
              sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            />
            <Link
              href="/get-involved"
              className="group flex min-h-[14rem] flex-col justify-between rounded-lg bg-[#8BE13B] p-6 text-[#0F3B2A] transition-colors hover:bg-[#9BEA45] dark:text-seda-ink sm:col-span-2 sm:p-8 lg:col-span-4"
            >
              <ArrowUpRight className="h-8 w-8 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" aria-hidden="true" />
              <span className="font-serif text-2xl font-bold leading-[1.1] sm:text-3xl">Partner with us</span>
            </Link>
          </div>
        </div>
      </section>

      {/* ─── 5. How we work: numbered editorial list ─────────────────── */}
      <section className="bg-dbc-earth-50 py-20 sm:py-28">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-4">
            <h2 className="text-display-lg text-balance font-serif text-dbc-green-950">
              The principles behind our work.
            </h2>
          </div>
          <ol className="grid gap-x-12 gap-y-10 sm:grid-cols-2 lg:col-span-8">
            {HOW_WE_WORK.map((item, i) => (
              <li key={item.title} className="border-t border-dbc-green-800/30 pt-6">
                <span className="font-serif text-4xl text-dbc-gold-700" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-3 font-serif text-2xl text-dbc-green-950">{item.title}</h3>
                <p className="mt-3 max-w-sm text-base leading-relaxed text-stone-600">{item.body}</p>
                <Link
                  href={item.href}
                  className="mt-2 inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-dbc-green-800 transition-colors hover:text-dbc-green-950"
                >
                  {item.cta} <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ─── 6. Framed photographic statement: tinted full-bleed photo with two
           thin-bordered frames; the left holds the message and CTA, the right
           is an empty frame the photo shows through. ─────────────────────── */}
      <section className="relative isolate overflow-hidden bg-seda-deep text-white">
        <Image
          src="/images/field/school-distribution.jpg"
          alt="SEDA Foundation staff handing out supplies to pupils at their school"
          fill
          sizes="100vw"
          quality={60}
          className="-z-10 object-cover object-[60%_45%]"
        />
        {/* Brand tint: dense on the left for legibility, lighter on the right. */}
        <div
          className="absolute inset-0 -z-10 bg-gradient-to-r from-seda-deep/95 via-seda-deep/75 to-seda-deep/30"
          aria-hidden="true"
        />
        <div className="mx-auto grid max-w-[82rem] gap-6 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-2 lg:gap-8 lg:px-8 lg:py-24">
          <div className="flex flex-col justify-center rounded-lg border border-white/80 p-7 sm:p-10">
            <p className="font-serif text-sm font-bold uppercase tracking-[0.06em] text-seda-lime sm:text-base">
              Our Work
            </p>
            <h2 className="mt-4 font-serif text-2xl font-extrabold leading-[1.18] text-white sm:text-3xl lg:text-[2.25rem]">
              We focus on agriculture, education, energy, health and social services for inclusive development.
            </h2>
            <p className="mt-5 max-w-xl text-base leading-snug text-white/95 sm:text-lg">
              SEDA designs and delivers programmes that strengthen livelihoods, build institutional and community
              capacity, and promote inclusive social and economic development.
            </p>
            <div className="mt-8">
              <Link href="/our-work" className="btn btn-primary btn-lg">
                Learn about our work <ArrowRight className="btn-arrow" aria-hidden="true" />
              </Link>
            </div>
          </div>
          {/* Empty frame: the photo shows through. Decorative, hidden on phones. */}
          <div className="hidden rounded-lg border border-white/80 lg:block" aria-hidden="true" />
        </div>
      </section>

      {/* ─── Featured video (content/home-video.ts) ─────────────────── */}
      <VideoFeature />

      {/* ─── Campaigns (only when the CMS has active ones) ────────────── */}
      {activeCampaigns.length > 0 && (
        <section className="bg-white py-20 sm:py-28 lg:py-32">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <h2 className="text-display-lg text-balance font-serif text-dbc-green-950">Current campaigns</h2>
              </div>
              <Link
                href="/donate"
                className="group inline-flex items-center gap-2 border-b border-dbc-green-700 pb-1 text-sm font-semibold text-dbc-green-800 transition-colors hover:border-dbc-green-950"
              >
                All ways to give <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </Link>
            </div>
            <div className="mt-10 grid gap-x-8 gap-y-14 sm:mt-14 md:grid-cols-2 lg:grid-cols-3">
              {activeCampaigns.map((c) => {
                const pct = campaignProgress(c.raisedAmount ?? "0", c.goalAmount);
                return (
                  <Link key={c.id} href={`/donate/${c.slug}`} className="group block">
                    <div className="aspect-[16/10] overflow-hidden bg-dbc-green-100">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={c.featuredImageUrl ?? FALLBACK_IMG}
                        alt={c.name}
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                        loading="lazy"
                      />
                    </div>
                    <div className="mt-5 border-t border-stone-300 pt-5">
                      <h3 className="font-serif text-2xl leading-snug text-dbc-green-950 transition-colors group-hover:text-dbc-green-700">
                        {c.name}
                      </h3>
                      {c.shortDescription && (
                        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-stone-600">{c.shortDescription}</p>
                      )}
                      <div className="mt-5">
                        <div className="flex items-baseline justify-between gap-3 text-xs">
                          <span className="font-semibold text-dbc-green-800">
                            {formatCurrency(c.raisedAmount ?? "0", c.currency)} raised
                          </span>
                          <span className="text-stone-500">
                            of {formatCurrency(c.goalAmount, c.currency)} · {pct}%
                          </span>
                        </div>
                        <div className="mt-2 h-1.5 overflow-hidden bg-stone-200">
                          <div className="h-full bg-dbc-green-700" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ─── 7. News & Updates: featured carousel + latest (hidden until something is published) */}
      {latestNews.items.length === 0 ? (
        <NewsSection featured={STATIC_NEWS.filter((i) => i.isFeatured)} latest={STATIC_NEWS} />
      ) : (
        <NewsSection featured={featuredNews.items} latest={latestNews.items} />
      )}

      {/* ─── Board members ─────────────────────────────────────────────── */}
      <section className="bg-white py-20 sm:py-28" aria-labelledby="home-board-heading">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <h2 id="home-board-heading" className="text-display-lg text-balance font-serif text-[#0F3B2A] dark:text-white">
                Our Board Members
              </h2>
              <p className="mt-4 text-base leading-relaxed text-stone-700 sm:text-lg">
                SEDA&apos;s Board provides strategic oversight and good governance, and holds the Foundation to its
                mission and values.
              </p>
            </div>
            <Link
              href="/about#board"
              className="group inline-flex items-center gap-2 border-b border-current pb-1 text-sm font-semibold text-[#0F3B2A] transition-colors hover:text-dbc-green-700 dark:text-white"
            >
              About SEDA <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          </div>
          <div className="mt-12">
            <BoardGrid />
          </div>
        </div>
      </section>

      {/* ─── 8. Join our mission: split band ──────────────────────────── */}
      <section className="bg-dbc-green-950 py-20 text-white sm:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <h2 className="text-display-lg text-balance font-serif">
              Join SEDA&apos;s mission for sustainable development.
            </h2>
          </div>
          <div className="lg:col-span-5 lg:col-start-8">
            <p className="text-base leading-relaxed text-dbc-earth-100 sm:text-lg">
              Leave your email and we will share stories, updates and ways to get
              involved.
            </p>
            <div className="mt-6">
              <NewsletterForm dark />
            </div>
          </div>
        </div>
      </section>

      {/* ─── 9. Closing call to action: typography-led ────────────────── */}
      <section className="bg-white py-20 sm:py-28 lg:py-32">
        <div className="mx-auto max-w-5xl px-4 text-center sm:px-6">
          <h2 className="text-display-xl text-balance font-serif text-dbc-green-950">
            {metrics[0]
              ? `${metrics[0].value} ${metrics[0].label.toLowerCase()} and counting.`
              : "Together we can build sustainable social and economic well-being."}
          </h2>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-stone-600">
            Your support helps SEDA strengthen livelihoods, build community capacity
            and promote inclusive development across Agriculture, Education, Energy
            and Social Services.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-4">
            <Link
              href="/donate"
              className="btn btn-primary btn-lg"
            >
              <Heart strokeWidth={2.4} aria-hidden="true" /> Donate Now <ArrowRight className="btn-arrow" aria-hidden="true" />
            </Link>
            <Link
              href="/impact"
              className="border-b border-dbc-green-800 pb-1 text-base font-semibold text-dbc-green-900 transition-colors hover:border-dbc-green-950"
            >
              See our impact
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
