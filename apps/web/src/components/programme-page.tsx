import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Handshake } from "lucide-react";
import { CategoryIcon } from "@/components/home/news-category-icon";
import { orientationOf } from "@/lib/images";
import { AutoplayVideo } from "@/components/autoplay-video";

export interface ProgrammeSection {
  heading: string;
  body?: ReactNode;
  /** Short items shown as numbered cards on a dark band (e.g. "Areas of attention"). */
  points?: string[];
  image?: {
    src: string;
    alt: string;
    /** Use "portrait" for tall photos so they are not cropped into a landscape frame. */
    orientation?: "landscape" | "portrait";
  };
  /** Kept for compatibility with older page definitions; layout is now automatic. */
  wide?: boolean;
  hideAccent?: boolean;
  center?: boolean;
}

/** A video shown in its own section after the first content section. */
export interface ProgrammeVideo {
  src: string;
  /** Still shown before the video plays (and while it loads). */
  poster?: string;
  heading: string;
  description?: string;
  /** Short description of the video for screen readers. */
  label: string;
}

/** Large video player that plays when it scrolls into view. */
function VideoSection({ video }: { video: ProgrammeVideo }) {
  return (
    <section className="bg-seda-ink py-16 text-white sm:py-20" aria-labelledby="programme-video-heading">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <p className="flex items-center gap-3 text-sm font-bold uppercase tracking-[0.12em] text-seda-lime">
          <span className="h-1 w-8 rounded-full bg-seda-lime" aria-hidden="true" />
          Watch
        </p>
        <h2 id="programme-video-heading" className="mt-4 text-balance font-serif text-[clamp(1.75rem,1.3rem+1.5vw,2.5rem)] font-extrabold leading-tight">
          {video.heading}
        </h2>
        {video.description && <p className="mt-4 max-w-3xl text-base leading-relaxed text-white/80 sm:text-lg">{video.description}</p>}
        <div className="relative mt-10">
          <div className="absolute -bottom-3 -right-3 -z-0 h-2/3 w-2/3 rounded-3xl bg-seda-lime sm:-bottom-4 sm:-right-4" aria-hidden="true" />
          <AutoplayVideo
            src={video.src}
            poster={video.poster}
            label={video.label}
            className="relative aspect-video w-full rounded-3xl bg-black object-contain shadow-2xl ring-1 ring-white/15"
          />
        </div>
      </div>
    </section>
  );
}

export interface ProgrammeCta {
  title: string;
  description: string;
  linkText: string;
  linkHref: string;
}

type Img = NonNullable<ProgrammeSection["image"]>;

/** SEDA's focus areas, for the area badge and the "explore other areas" strip. */
const FOCUS_AREAS = [
  { slug: "agriculture", title: "Agriculture", image: "/images/hero/seda-community-meeting.jpg", blurb: "Agricultural livelihoods, food production and rural enterprise." },
  { slug: "education", title: "Education", image: "/images/field/pupils-with-staff.jpg", blurb: "Learners, teachers and skills development." },
  { slug: "energy", title: "Energy", image: "/images/field/site-assessment.jpg", blurb: "Renewable energy and community energy access." },
  { slug: "health", title: "Health", image: "/images/field/health-mother-baby.jpg", blurb: "Community health, nutrition and access to care." },
  { slug: "social-services", title: "Social Services", image: "/images/field/community-address.jpg", blurb: "Community participation, social support and inclusion." },
] as const;

function Eyebrow({ children, light = false }: { children: ReactNode; light?: boolean }) {
  return (
    <p className={`flex items-center gap-3 text-sm font-bold uppercase tracking-[0.12em] ${light ? "text-white" : "text-seda-green dark:text-seda-lime"}`}>
      <span className="h-1 w-10 rounded-full bg-seda-lime" aria-hidden="true" />
      {children}
    </p>
  );
}

function SectionPhoto({ img, sizes, className = "" }: { img: Img; sizes: string; className?: string }) {
  const portrait = orientationOf(img.src, img.orientation) === "portrait";
  return (
    <figure className={className}>
      <div className={`img-zoom relative overflow-hidden rounded-3xl bg-seda-ink shadow-[0_18px_40px_rgba(3,39,30,0.14)] ${portrait ? "aspect-[4/5]" : "aspect-[4/3]"}`}>
        <Image src={img.src} alt={img.alt} fill sizes={sizes} className={`object-cover ${portrait ? "object-[50%_30%]" : "object-center"}`} />
      </div>
      <figcaption className="mt-3 text-sm leading-snug text-stone-600">{img.alt}</figcaption>
    </figure>
  );
}

/** Text beside a photo; `flip` puts the photo on the left. */
function SplitSection({ s, n, flip, tinted }: { s: ProgrammeSection; n: number; flip: boolean; tinted: boolean }) {
  return (
    <section className={tinted ? "bg-[#F7F9F6] dark:bg-seda-ink" : "bg-white dark:bg-seda-deep"} aria-labelledby={`section-${n}`}>
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-20 sm:px-6 sm:py-24 lg:grid-cols-12 lg:gap-16 lg:px-8">
        <div className={`lg:col-span-6 ${flip ? "lg:order-2" : ""}`}>
          <Eyebrow>{String(n).padStart(2, "0")}</Eyebrow>
          <h2 id={`section-${n}`} className="mt-4 text-balance font-serif text-[clamp(2rem,1.5rem+1.6vw,2.75rem)] font-extrabold leading-[1.1] text-seda-deep dark:text-white">
            {s.heading}
          </h2>
          {s.body && <div className="mt-6 space-y-4 text-base leading-relaxed text-stone-700 sm:text-[1.0625rem]">{s.body}</div>}
        </div>
        {s.image && (
          <SectionPhoto
            img={s.image}
            sizes="(min-width: 1024px) 600px, 100vw"
            className={`lg:col-span-6 ${flip ? "lg:order-1" : ""}`}
          />
        )}
      </div>
    </section>
  );
}

/** Numbered cards on a dark green band, with the section photo alongside. */
function PointsSection({ s, n }: { s: ProgrammeSection; n: number }) {
  const points = s.points ?? [];
  return (
    <section className="relative overflow-hidden bg-seda-deep text-white" aria-labelledby={`section-${n}`}>
      {/* Soft lime glow for depth */}
      <div className="pointer-events-none absolute -right-40 -top-40 h-96 w-96 rounded-full bg-seda-lime/10 blur-3xl" aria-hidden="true" />
      <div className="relative mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-6 sm:py-24 lg:grid-cols-12 lg:gap-16 lg:px-8">
        <div className={s.image ? "lg:col-span-7" : "lg:col-span-12"}>
          <Eyebrow light>{String(n).padStart(2, "0")}</Eyebrow>
          <h2 id={`section-${n}`} className="mt-4 text-balance font-serif text-[clamp(2rem,1.5rem+1.6vw,2.75rem)] font-extrabold leading-[1.1]">
            {s.heading}
          </h2>
          {s.body && <div className="mt-5 max-w-2xl space-y-4 text-base leading-relaxed text-white/85 sm:text-[1.0625rem]">{s.body}</div>}
          <ol className="mt-10 grid gap-4 sm:grid-cols-2">
            {points.map((p, i) => (
              <li key={p} className="flex items-start gap-4 rounded-2xl bg-white/[0.06] p-5 ring-1 ring-white/10 transition-colors hover:bg-white/10">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-seda-lime font-serif text-lg font-extrabold text-seda-ink" aria-hidden="true">
                  {i + 1}
                </span>
                <span className="pt-2 text-lg font-bold leading-snug">{p}</span>
              </li>
            ))}
          </ol>
        </div>
        {s.image && (
          <figure className="lg:col-span-5 lg:self-center">
            <div className="img-zoom relative aspect-[4/3] overflow-hidden rounded-3xl ring-4 ring-seda-lime/30 lg:aspect-[5/4]">
              <Image src={s.image.src} alt={s.image.alt} fill sizes="(min-width: 1024px) 480px, 100vw" className="object-cover" />
            </div>
            <figcaption className="mt-3 text-sm leading-snug text-white/70">{s.image.alt}</figcaption>
          </figure>
        )}
      </div>
    </section>
  );
}

function ProgrammeHero({
  title,
  intro,
  image,
  slug,
  backHref,
  backLabel,
  cta,
}: {
  title: string;
  intro: string;
  image: { src: string; position?: string } | undefined;
  slug: string | null;
  backHref?: string;
  backLabel?: string;
  cta?: ProgrammeCta;
}) {
  return (
    <section className="relative overflow-hidden bg-seda-deep text-white">
      <div className="pointer-events-none absolute -left-32 bottom-0 h-80 w-80 rounded-full bg-seda-lime/10 blur-3xl" aria-hidden="true" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 pb-24 pt-10 sm:px-6 sm:pb-28 sm:pt-14 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:pb-32">
        <div className="lg:col-span-6">
          {backHref && (
            <Link href={backHref} className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-white/80 transition-colors hover:text-seda-lime">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {backLabel ?? "Back"}
            </Link>
          )}
          <div className="mt-4 flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-seda-lime text-seda-ink" aria-hidden="true">
              <CategoryIcon slug={slug} className="h-6 w-6" />
            </span>
            <Eyebrow light>Focus Area</Eyebrow>
          </div>
          <h1 className="mt-5 text-balance font-serif text-[clamp(2.75rem,1.9rem+3.6vw,5rem)] font-extrabold leading-[1.02] tracking-tight">
            {title}
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/85">{intro}</p>
          <div className="mt-9 flex flex-wrap gap-3">
            {cta && (
              <Link href={cta.linkHref} className="inline-flex min-h-[52px] items-center gap-2 rounded-xl bg-seda-lime px-7 text-base font-bold text-seda-ink transition-colors hover:bg-[#A4F046]">
                {cta.linkText} <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </Link>
            )}
            <Link href="#explore-areas" className="inline-flex min-h-[52px] items-center rounded-xl border-2 border-white/70 px-7 text-base font-bold text-white transition-colors hover:bg-white/10">
              Other focus areas
            </Link>
          </div>
        </div>

        {image && (
          <div className="relative lg:col-span-6">
            {/* Lime block offset behind the photo */}
            <div className="absolute -bottom-4 -right-4 hidden h-2/3 w-2/3 rounded-3xl bg-seda-lime sm:block" aria-hidden="true" />
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl shadow-2xl ring-1 ring-white/10">
              <Image src={image.src} alt="" fill priority sizes="(min-width: 1024px) 620px, 100vw" className={`kenburns object-cover ${image.position ?? "object-center"}`} />
            </div>
          </div>
        )}
      </div>
      <svg className="absolute inset-x-0 -bottom-px h-10 w-full text-white dark:text-seda-deep sm:h-16" viewBox="0 0 1440 64" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 64V40C360 0 1080 0 1440 40v24z" fill="currentColor" />
      </svg>
    </section>
  );
}

function ExploreAreas({ current }: { current: string | null }) {
  const others = FOCUS_AREAS.filter((a) => a.slug !== current);
  return (
    <section id="explore-areas" className="scroll-mt-24 bg-[#F7F9F6] py-20 dark:bg-seda-ink sm:py-24" aria-labelledby="explore-heading">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <Eyebrow>Our Work</Eyebrow>
            <h2 id="explore-heading" className="mt-4 font-serif text-[clamp(2rem,1.5rem+1.6vw,2.75rem)] font-extrabold leading-[1.1] text-seda-deep dark:text-white">
              Explore other <span className="text-seda-green dark:text-seda-lime">focus areas</span>
            </h2>
          </div>
          <Link href="/our-work" className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border-2 border-seda-deep px-5 text-sm font-bold text-seda-deep transition-colors hover:bg-seda-deep hover:text-white dark:border-white dark:text-white">
            All focus areas <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {others.map((a) => (
            <li key={a.slug}>
              <Link
                href={`/our-work/${a.slug}`}
                className="group relative flex aspect-[16/11] flex-col justify-end overflow-hidden rounded-2xl bg-seda-ink p-6 text-white focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-seda-lime sm:aspect-[3/4]"
              >
                <Image src={a.image} alt="" fill sizes="(min-width: 1024px) 300px, (min-width: 640px) 50vw, 100vw" className="-z-0 object-cover transition-transform duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B2A1C] via-[#0B2A1C]/70 to-transparent" aria-hidden="true" />
                <div className="relative">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-seda-lime text-seda-ink" aria-hidden="true">
                    <CategoryIcon slug={a.slug} className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 font-serif text-2xl font-extrabold">{a.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/85">{a.blurb}</p>
                  <span className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-seda-lime">
                    Explore <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function ProgrammePage({
  title,
  intro,
  sections,
  cta,
  backHref = "/our-work",
  backLabel = "All focus areas",
  heroImage,
  video,
}: {
  title: string;
  intro: string;
  sections: ProgrammeSection[];
  cta?: ProgrammeCta;
  backHref?: string;
  backLabel?: string;
  /** Hero photo; defaults to the first section photo. */
  heroImage?: { src: string; position?: string };
  /** Optional video, shown after the first section. */
  video?: ProgrammeVideo;
}) {
  const slug = FOCUS_AREAS.find((a) => a.title === title)?.slug ?? null;
  const firstImage = sections.find((s) => s.image)?.image;
  const hero = heroImage ?? firstImage;
  // Don't repeat the hero photo further down the page.
  const shown = sections.map((s) => (s.image && s.image.src === hero?.src ? { ...s, image: undefined } : s));

  let split = 0;
  return (
    <>
      <ProgrammeHero title={title} intro={intro} image={hero} slug={slug} backHref={backHref} backLabel={backLabel} cta={cta} />

      {shown.map((s, i) => {
        const n = i + 1;
        if (s.points?.length) return <PointsSection key={s.heading} s={s} n={n} />;
        const idx = split++;
        const section = <SplitSection key={s.heading} s={s} n={n} flip={idx % 2 === 1} tinted={idx % 2 === 1} />;
        if (i === 0 && video) return [section, <VideoSection key="programme-video" video={video} />];
        return section;
      })}

      <ExploreAreas current={slug} />

      {cta && (
        <section className="bg-white py-16 dark:bg-seda-deep sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="relative grid items-center gap-8 overflow-hidden rounded-3xl bg-seda-ink px-7 py-12 text-white sm:px-12 lg:grid-cols-12 lg:py-14">
              <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-seda-lime/15 blur-3xl" aria-hidden="true" />
              <div className="relative flex items-start gap-5 lg:col-span-7">
                <span className="hidden h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-seda-lime text-seda-ink sm:flex" aria-hidden="true">
                  <Handshake className="h-7 w-7" />
                </span>
                <div>
                  <h2 className="text-balance font-serif text-[clamp(1.875rem,1.4rem+1.5vw,2.75rem)] font-extrabold leading-tight">{cta.title}</h2>
                  <p className="mt-3 max-w-xl text-base leading-relaxed text-white/85 sm:text-lg">{cta.description}</p>
                </div>
              </div>
              <div className="relative flex flex-wrap gap-3 lg:col-span-5 lg:justify-end">
                <Link href={cta.linkHref} className="inline-flex min-h-[52px] items-center gap-2 rounded-xl bg-seda-lime px-7 text-base font-bold text-seda-ink transition-colors hover:bg-[#A4F046]">
                  {cta.linkText} <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </Link>
                <Link href="/contact" className="inline-flex min-h-[52px] items-center rounded-xl border-2 border-white/70 px-7 text-base font-bold text-white transition-colors hover:bg-white/10">
                  Contact us
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
