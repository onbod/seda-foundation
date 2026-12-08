import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { api } from "@/lib/api";
import { formatCurrency, formatDate, campaignProgress } from "@/lib/format";
import { HeroBackground } from "@/components/hero-background";
import { NewsletterForm } from "@/components/newsletter-form";
import { ImageCard, NewsFeature } from "@/components/editorial/previews";
import { listItems } from "@/lib/editorial-data";
import type { CampaignDto, ImpactMetricDto, PartnerDto } from "@dbc/types";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

/** Shown when the CMS has no active partners or the API can't be reached. */
const FALLBACK_PARTNERS: { name: string; logo: string; website: string | null }[] = [
  { name: "NEHADO", logo: "/images/nehado-logo.jpg", website: null },
  { name: "SOS Children's Villages", logo: "/images/sos-logo.jpg", website: null },
  { name: "Morning Star Clinic", logo: "/images/morning-star-logo.jpg", website: null },
];

/** Programme tiles for the bento grid (copy from the programme pages). */
const PROGRAMMES = {
  education: {
    title: "Education",
    href: "/our-work/education",
    focus: "School materials, uniforms and keeping children enrolled and learning.",
    image: "/images/Edu104.jpg",
    alt: "Schoolchildren in uniform gathered outdoors",
  },
  protection: {
    title: "Child Protection",
    href: "/our-work/child-protection",
    focus: "Prevention, counselling and family strengthening so every child is safe.",
    image: "/images/child104.jpeg",
    alt: "Children supported by our child protection work",
  },
  health: {
    title: "Health & Well-being",
    href: "/our-work/health",
    focus: "Nutrition, basic healthcare and hygiene education for children and families.",
    image: "/images/Health102.jpg",
    alt: "Healthcare professional with community members",
  },
  empowerment: {
    title: "Empowerment",
    href: "/our-work/empowerment",
    focus: "Skills training and livelihoods that strengthen parents and young people.",
    image: "/images/Emp002.jpg",
    alt: "Livelihood support for families",
  },
  faith: {
    title: "Faith, Unity & Community Development",
    href: "/our-work/faith",
    focus: "Nurturing spiritual growth, religious harmony and community development alongside our other programmes.",
  },
};

const HOW_WE_WORK = [
  {
    title: "Community-led",
    body: "Our programmes are shaped by the communities we serve, not decided for them.",
    href: "/about",
    cta: "How we work",
  },
  {
    title: "Child-centred",
    body: "Every decision starts with what is best for the child: safety, learning and dignity.",
    href: "/about#values",
    cta: "Our values",
  },
  {
    title: "Accountable",
    body: "We report openly on what we do, what it costs and what it achieves.",
    href: "/impact",
    cta: "See our impact",
  },
  {
    title: "Rooted locally",
    body: "Our team lives and works in Bo District, so we respond fast and stay long.",
    href: "/about#team",
    cta: "Meet our team",
  },
];

const FALLBACK_IMG =
  "data:image/svg+xml," +
  encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='1200' height='800'><rect fill='#163c2e' width='1200' height='800'/><circle cx='600' cy='380' r='120' fill='#d9a03a' opacity='0.9'/><text x='600' y='700' fill='#f0e7d8' font-family='serif' font-size='42' text-anchor='middle'>Dream Big for Children</text></svg>`,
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
      className={`group relative isolate flex min-h-[18rem] flex-col justify-end overflow-hidden bg-dbc-green-900 p-6 text-white sm:p-8 ${className}`}
    >
      <Image
        src={p.image}
        alt={p.alt}
        fill
        sizes={sizes}
        className="-z-10 object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-dbc-green-950/95 via-dbc-green-950/45 to-transparent" aria-hidden="true" />
      <h3 className={`text-balance font-serif leading-[1.05] ${large ? "text-[clamp(2rem,1.4rem+2.4vw,3.25rem)]" : "text-2xl sm:text-3xl"}`}>
        {p.title}
      </h3>
      <p className={`mt-3 max-w-md text-sm leading-relaxed text-dbc-earth-100 ${large ? "sm:text-base" : ""}`}>{p.focus}</p>
      <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-dbc-gold-300">
        Explore <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
      </span>
    </Link>
  );
}

export default async function HomePage() {
  const [stories, news, campaigns, metrics, partnerRes] = await Promise.all([
    listItems("stories", { pageSize: 3 }),
    listItems("news", { pageSize: 3 }),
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
  // News, Stories & Updates: a featured item (marked featured in the CMS, else
  // the newest) leads, with the next two most recent alongside.
  const editorial = [...stories.items, ...news.items].sort((a, b) =>
    (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""),
  );
  const editorialLead = editorial.find((i) => i.isFeatured) ?? editorial[0];
  const editorialRest = editorial.filter((i) => i !== editorialLead).slice(0, 2);

  return (
    <>
      {/* ─── 1. Hero: photographic ────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-dbc-green-950">
        <HeroBackground />
        <div className="relative mx-auto max-w-7xl px-4 pb-20 pt-28 sm:px-6 sm:pb-32 sm:pt-40 lg:px-8 lg:pb-36 lg:pt-44">
          <div className="max-w-3xl">
            <h1 className="text-display-xl text-balance font-serif text-white">
              Every child deserves the chance to{" "}
              <span className="relative inline-block bg-dbc-gold-400 px-2 text-dbc-green-950">
                thrive.
                <span className="absolute -bottom-1 left-0 h-1.5 w-full bg-dbc-gold-500/60" aria-hidden />
              </span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-dbc-earth-100 sm:mt-8 sm:text-lg">
              Dream Big for Children works with children, families and communities
              across Bo District, protecting, educating and empowering the next
              generation.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4 sm:mt-10">
              <Link
                href="/donate"
                className="inline-flex items-center gap-2 bg-dbc-gold-500 px-8 py-4 text-base font-semibold text-dbc-green-950 transition-colors hover:bg-dbc-gold-400"
              >
                Donation
              </Link>
              <Link
                href="/our-work"
                className="group inline-flex items-center gap-2 border-b border-white/40 pb-1 text-base font-semibold text-white transition-colors hover:border-white"
              >
                Explore Our Work
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 2. Who we are: oversized type + layered photo composition ── */}
      <section className="overflow-hidden bg-white py-20 sm:py-28 lg:py-32">
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8">
          <div className="min-w-0 lg:col-span-5">
            <h2 className="text-display-lg text-balance font-serif text-dbc-green-950">
              We are a community-based nonprofit working alongside the children and families of Bo District.
            </h2>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-stone-600 sm:mt-8 sm:text-lg">
              Established in Sierra Leone in 2022, Dream Big for Children was founded
              on a simple belief: children thrive when their families and communities
              are strong. We work where we are needed most, and we stay.
            </p>
            <Link
              href="/about"
              className="mt-8 inline-flex items-center gap-2 border-b border-dbc-green-700 pb-1 text-base font-semibold text-dbc-green-800 transition-colors hover:border-dbc-green-950 hover:text-dbc-green-950"
            >
              Learn about us <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {/* Main photo always shown whole at its natural 4:3. From the small
              breakpoint a second, smaller photo sits in the space beside it,
              offset downwards; the two never overlap. */}
          <div className="relative min-w-0 lg:col-span-7">
            <Image
              src="/images/Donation102.jpg"
              alt="Dream Big for Children with children and families in Bo District"
              width={1280}
              height={960}
              sizes="(min-width: 1280px) 560px, (min-width: 1024px) 44vw, (min-width: 640px) 74vw, 100vw"
              className="block h-auto w-full sm:ml-auto sm:w-[74%]"
            />
            <figure className="hidden sm:absolute sm:-bottom-10 sm:left-0 sm:block sm:w-[23%]">
              <div className="relative aspect-[3/4]">
                <Image
                  src="/images/Edu103.jpg"
                  alt="Children learning together"
                  fill
                  sizes="(min-width: 1024px) 180px, 23vw"
                  className="object-cover"
                />
              </div>
            </figure>
          </div>
        </div>
      </section>

      {/* ─── 3. Partners strip ────────────────────────────────────────── */}
      <section className="bg-dbc-earth-50 py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="font-serif text-3xl/[1.15] text-dbc-green-950 sm:text-4xl/[1.15]">
            Our Partners
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg leading-relaxed text-stone-600">
            We are grateful to the organisations that stand with us for children in Sierra Leone.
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

      {/* ─── 4. Programmes: bento grid ────────────────────────────────── */}
      <section className="bg-white py-20 sm:py-28 lg:py-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <h2 className="text-display-lg text-balance font-serif text-dbc-green-950">
                Programmes that help children and communities in Bo District learn, stay safe, stay healthy and build stronger futures.
              </h2>
            </div>
            <Link
              href="/our-work"
              className="group inline-flex items-center gap-2 border-b border-dbc-green-700 pb-1 text-sm font-semibold text-dbc-green-800 transition-colors hover:border-dbc-green-950"
            >
              All programmes <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-12 grid gap-3 sm:grid-cols-2 sm:gap-4 lg:mt-16 lg:grid-cols-12 lg:grid-rows-[minmax(17rem,auto)_minmax(17rem,auto)_auto]">
            <ProgrammeTile
              p={PROGRAMMES.education}
              large
              className="sm:col-span-2 sm:min-h-[26rem] lg:col-span-7 lg:row-span-2 lg:min-h-0"
              sizes="(min-width: 1024px) 58vw, 100vw"
            />
            <ProgrammeTile
              p={PROGRAMMES.protection}
              className="lg:col-span-5"
              sizes="(min-width: 1024px) 42vw, (min-width: 640px) 50vw, 100vw"
            />
            <ProgrammeTile
              p={PROGRAMMES.health}
              className="lg:col-span-5"
              sizes="(min-width: 1024px) 42vw, (min-width: 640px) 50vw, 100vw"
            />
            <ProgrammeTile
              p={PROGRAMMES.empowerment}
              className="lg:col-span-5"
              sizes="(min-width: 1024px) 42vw, (min-width: 640px) 50vw, 100vw"
            />
            {/* Typographic tile: the faith programme's photos are too small
                to run large, so this one is led by type instead. */}
            <Link
              href={PROGRAMMES.faith.href}
              className="group flex min-h-[14rem] flex-col justify-between bg-dbc-green-950 p-6 text-white transition-colors hover:bg-dbc-green-900 sm:p-8 lg:col-span-4"
            >
              <span className="font-serif text-5xl text-dbc-gold-400" aria-hidden="true">05</span>
              <span>
                <span className="block text-balance font-serif text-2xl leading-[1.1] sm:text-3xl">{PROGRAMMES.faith.title}</span>
                <span className="mt-3 block text-sm leading-relaxed text-dbc-earth-200">{PROGRAMMES.faith.focus}</span>
              </span>
            </Link>
            <Link
              href="/donate"
              className="group flex min-h-[14rem] flex-col justify-between bg-dbc-gold-400 p-6 text-dbc-green-950 transition-colors hover:bg-dbc-gold-300 sm:col-span-2 sm:p-8 lg:col-span-3"
            >
              <ArrowUpRight className="h-8 w-8 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" aria-hidden="true" />
              <span className="font-serif text-2xl leading-[1.1] sm:text-3xl">Fund a programme</span>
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

      {/* ─── 6. Full-bleed photographic statement ─────────────────────── */}
      <section className="relative isolate overflow-hidden bg-dbc-green-950 text-white">
        <Image
          src="/images/Health103.jpg"
          alt=""
          fill
          sizes="100vw"
          quality={60}
          className="-z-10 object-cover object-[70%_40%]"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-dbc-green-950/95 via-dbc-green-950/75 to-dbc-green-950/30" aria-hidden="true" />
        <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-36 lg:px-8 lg:py-44">
          <div className="max-w-3xl">
            <h2 className="text-display-lg text-balance font-serif">
              We focus on education, protection, health and empowerment, every day and in times of crisis.
            </h2>
            <Link
              href="/our-work"
              className="mt-10 inline-flex items-center gap-2 border-b border-white/50 pb-1 text-base font-semibold text-white transition-colors hover:border-white"
            >
              Learn about our work <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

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

      {/* ─── 7. News, Stories & Updates (hidden until something is published) */}
      {editorialLead && (
        <section aria-labelledby="editorial-heading" className="bg-white py-20 sm:py-28 lg:py-32">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-6 border-b border-stone-300 pb-8 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-8">
                <h2 id="editorial-heading" className="text-display-lg text-balance font-serif text-dbc-green-950">
                  News, Stories &amp; Updates
                </h2>
                <p className="mt-4 max-w-2xl text-lg leading-relaxed text-stone-600">
                  The latest from our programmes, and the people and communities behind our work in Bo District.
                </p>
              </div>
              <div className="flex flex-wrap gap-x-8 gap-y-3 lg:col-span-4 lg:justify-end">
                <Link href="/news" className="group inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-dbc-green-800 underline-offset-4 hover:underline">
                  All news <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </Link>
                <Link href="/stories" className="group inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-dbc-green-800 underline-offset-4 hover:underline">
                  All stories <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="mt-12">
              <NewsFeature item={editorialLead} headingLevel="h3" />
            </div>

            {editorialRest.length > 0 && (
              <div className="mt-16 grid gap-12 border-t border-stone-300 pt-12 md:grid-cols-12 md:gap-8 lg:gap-12">
                {editorialRest.map((item, i) => (
                  <div key={item.id} className={i === 0 ? "md:col-span-7" : "md:col-span-5 md:mt-20"}>
                    <ImageCard
                      item={item}
                      aspect={i === 0 ? "aspect-[3/2]" : "aspect-[4/5]"}
                      sizes={i === 0 ? "(min-width: 768px) 58vw, 100vw" : "(min-width: 768px) 42vw, 100vw"}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* ─── 8. Join our mission: split band ──────────────────────────── */}
      <section className="bg-dbc-green-950 py-20 text-white sm:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <h2 className="text-display-lg text-balance font-serif">
              Join our mission to help children in Bo District.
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
              : "Children in Bo District cannot wait. Your gift helps them today."}
          </h2>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-stone-600">
            Every donation goes directly to programmes that keep children in school,
            safe and healthy. Your support, month after month, changes the course of
            a child's life.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-4">
            <Link
              href="/donate"
              className="bg-dbc-gold-500 px-9 py-4 text-base font-semibold text-dbc-green-950 transition-colors hover:bg-dbc-gold-400"
            >
              Donation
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
