import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { PageHero } from "@/components/ui/page-hero";
import { Caption, Photo } from "@/components/ui/editorial";
import { canBleed, imageMeta, orientationOf, type Orientation } from "@/lib/images";

export interface ProgrammeSection {
  heading: string;
  body: ReactNode;
  image?: {
    src: string;
    alt: string;
    /** Use "portrait" for tall photos so they are not cropped into a landscape frame. */
    orientation?: "landscape" | "portrait";
  };
  wide?: boolean;
  hideAccent?: boolean;
  center?: boolean;
}

export interface ProgrammeCta {
  title: string;
  description: string;
  linkText: string;
  linkHref: string;
}

type Img = NonNullable<ProgrammeSection["image"]>;

/**
 * The page is laid out as an editorial long-read: numbered chapters of text,
 * with the photographs set between them in varied, art-directed treatments
 * (full-bleed bands, offset insets, staggered pairs, portraits, uncropped
 * graphics) chosen from each photo's real shape and resolution, instead of
 * repeating the same image-beside-text block for every section.
 */
type Block =
  | { kind: "chapter"; section: ProgrammeSection; n: number }
  | { kind: "figure"; mode: "bleed" | "inset" | "portrait" | "small" | "graphic"; img: Img }
  | { kind: "duo"; a: Img; b: Img };

function isSmall(src: string) {
  const m = imageMeta(src);
  return !!m && m.width < 700;
}

function planBlocks(sections: ProgrammeSection[], heroSrc: string | undefined): Block[] {
  const blocks: Block[] = [];
  let pending: Img | null = null; // a landscape photo waiting to be paired
  let cycle = 0;

  sections.forEach((section, i) => {
    blocks.push({ kind: "chapter", section, n: i + 1 });
    const img = section.image;
    if (!img || img.src === heroSrc) return;
    const o: Orientation = orientationOf(img.src, img.orientation);

    if (o === "graphic") {
      blocks.push({ kind: "figure", mode: "graphic", img });
      return;
    }
    if (isSmall(img.src)) {
      blocks.push({ kind: "figure", mode: "small", img });
      return;
    }
    if (pending) {
      blocks.push({ kind: "duo", a: pending, b: img });
      pending = null;
      return;
    }
    if (o === "portrait") {
      blocks.push({ kind: "figure", mode: "portrait", img });
      return;
    }
    const step = cycle++ % 3;
    if (step === 0 && canBleed(img.src)) blocks.push({ kind: "figure", mode: "bleed", img });
    else if (step === 2) pending = img;
    else blocks.push({ kind: "figure", mode: "inset", img });
  });

  if (pending) blocks.push({ kind: "figure", mode: "inset", img: pending });
  return blocks;
}

function Chapter({ section: s, n }: { section: ProgrammeSection; n: number }) {
  const heading = (
    <h2 className="text-balance font-serif text-3xl/[1.12] text-dbc-green-950 sm:text-4xl/[1.12] lg:text-[2.5rem]/[1.12]">
      {s.heading}
    </h2>
  );
  const body = <div className="space-y-4 text-base leading-relaxed text-stone-700 sm:text-[1.0625rem]">{s.body}</div>;

  if (s.center) {
    return (
      <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
        {heading}
        <div className="mt-8 text-left sm:text-center [&_ul]:text-left">{body}</div>
      </div>
    );
  }

  if (s.wide) {
    return (
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          {heading}
        </div>
        <div className="mt-10">{body}</div>
      </div>
    );
  }

  // Heading in a narrow column that stays in view while the reader moves
  // through the longer text column beside it.
  return (
    <div className="mx-auto grid max-w-6xl gap-6 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
      <div className="lg:col-span-4 lg:self-start lg:sticky lg:top-28">
        {heading}
      </div>
      <div className="min-w-0 max-w-2xl lg:col-span-7 lg:col-start-6 lg:pt-2">{body}</div>
    </div>
  );
}

function Figure({ mode, img }: { mode: Extract<Block, { kind: "figure" }>["mode"]; img: Img }) {
  switch (mode) {
    case "bleed":
      return (
        <figure>
          <Photo
            src={img.src}
            alt={img.alt}
            aspect="aspect-[4/3] sm:aspect-[16/9] lg:aspect-[21/9]"
            sizes="100vw"
          />
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <Caption>{img.alt}</Caption>
          </div>
        </figure>
      );
    case "inset":
      return (
        <figure className="mx-auto grid max-w-6xl gap-4 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
          <Photo
            src={img.src}
            alt={img.alt}
            aspect="aspect-[3/2]"
            sizes="(min-width: 1024px) 760px, 100vw"
            className="lg:col-span-8 lg:col-start-5 lg:row-start-1"
          />
          <figcaption className="text-sm leading-snug text-stone-600 lg:col-span-3 lg:col-start-1 lg:row-start-1 lg:self-end lg:border-t lg:border-stone-300 lg:pt-4">
            {img.alt}
          </figcaption>
        </figure>
      );
    case "portrait":
      return (
        <figure className="mx-auto grid max-w-6xl gap-4 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
          <Photo
            src={img.src}
            alt={img.alt}
            aspect="aspect-[4/5]"
            sizes="(min-width: 1024px) 440px, (min-width: 640px) 480px, 100vw"
            position="object-[50%_30%]"
            className="mx-auto w-full max-w-md lg:col-span-5 lg:col-start-2 lg:max-w-none"
          />
          <figcaption className="mx-auto w-full max-w-md text-sm leading-snug text-stone-600 lg:col-span-4 lg:col-start-8 lg:mx-0 lg:max-w-none lg:self-end lg:border-t lg:border-stone-300 lg:pt-4">
            {img.alt}
          </figcaption>
        </figure>
      );
    case "small": {
      // Low-resolution photo: shown at a size where it stays sharp.
      const m = imageMeta(img.src);
      return (
        <figure className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-md lg:ml-[41.666%] lg:mr-0">
            <Image
              src={img.src}
              alt={img.alt}
              width={m?.width ?? 400}
              height={m?.height ?? 300}
              sizes="(min-width: 640px) 448px, 100vw"
              className="h-auto w-full"
            />
            <Caption>{img.alt}</Caption>
          </div>
        </figure>
      );
    }
    case "graphic":
      return (
        <figure className="mx-auto max-w-4xl px-4 sm:px-6">
          <Photo
            src={img.src}
            alt={img.alt}
            aspect="aspect-[4/3]"
            sizes="(min-width: 896px) 896px, 100vw"
            contain
            className="border border-stone-200"
          />
          <Caption>{img.alt}</Caption>
        </figure>
      );
  }
}

function Duo({ a, b }: { a: Img; b: Img }) {
  const bPortrait = orientationOf(b.src, b.orientation) === "portrait";
  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:grid-cols-12 sm:gap-6 sm:px-6 lg:gap-8 lg:px-8">
      <figure className="sm:col-span-7">
        <Photo src={a.src} alt={a.alt} aspect="aspect-[4/3]" sizes="(min-width: 1152px) 640px, (min-width: 640px) 58vw, 100vw" />
        <Caption>{a.alt}</Caption>
      </figure>
      {/* Staggered: the second photo drops below the first for rhythm. */}
      <figure className="sm:col-span-5 sm:mt-24 lg:mt-32">
        <Photo
          src={b.src}
          alt={b.alt}
          aspect={bPortrait ? "aspect-[4/5]" : "aspect-[4/3]"}
          position={bPortrait ? "object-[50%_30%]" : "object-center"}
          sizes="(min-width: 1152px) 460px, (min-width: 640px) 42vw, 100vw"
        />
        <Caption>{b.alt}</Caption>
      </figure>
    </div>
  );
}

function ProgrammeHero({
  title,
  intro,
  image,
  backHref,
  backLabel,
}: {
  title: string;
  intro: string;
  image: { src: string; position?: string };
  backHref?: string;
  backLabel?: string;
}) {
  return (
    <section className="relative isolate flex min-h-[30rem] items-end overflow-hidden bg-dbc-green-950 text-white sm:min-h-[34rem] lg:min-h-[40rem]">
      <Image src={image.src} alt="" fill priority sizes="100vw" className={`-z-10 object-cover ${image.position ?? "object-center"}`} />
      {/* Scrim: keeps the headline readable over any photo. */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-dbc-green-950 via-dbc-green-950/70 to-dbc-green-950/20" aria-hidden="true" />
      <div className="mx-auto w-full max-w-6xl px-4 pb-12 pt-28 sm:px-6 sm:pb-16 lg:px-8 lg:pb-20">
        {backHref && (
          <Link
            href={backHref}
            className="mb-4 inline-flex min-h-[44px] items-center gap-2 text-sm text-dbc-earth-100 transition-colors hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {backLabel ?? "Back"}
          </Link>
        )}
        <h1 className="text-display-xl mt-4 max-w-4xl text-balance font-serif">{title}</h1>
        <p className="mt-6 max-w-2xl text-base leading-relaxed text-dbc-earth-100 sm:text-lg">{intro}</p>
      </div>
    </section>
  );
}

export function ProgrammePage({
  title,
  intro,
  sections,
  cta,
  backHref,
  backLabel,
  heroImage,
}: {
  title: string;
  intro: string;
  sections: ProgrammeSection[];
  cta?: ProgrammeCta;
  backHref?: string;
  backLabel?: string;
  /** Hero photo to use when none of the section photos is large enough to run full-bleed. */
  heroImage?: { src: string; position?: string };
}) {
  // An explicit hero photo wins; otherwise the first sharp landscape photo leads the page.
  const autoHero = sections
    .map((s) => s.image)
    .find((img): img is Img => !!img && orientationOf(img.src, img.orientation) === "landscape" && canBleed(img.src));
  const hero = heroImage ?? autoHero;
  const blocks = planBlocks(sections, hero?.src);

  return (
    <>
      {hero ? (
        <ProgrammeHero title={title} intro={intro} image={hero} backHref={backHref} backLabel={backLabel} />
      ) : (
        <PageHero backHref={backHref} backLabel={backLabel} title={title} description={intro} />
      )}

      <div className="space-y-20 bg-white py-20 sm:space-y-28 sm:py-28">
        {blocks.map((b, i) => {
          if (b.kind === "chapter") return <Chapter key={`c${i}`} section={b.section} n={b.n} />;
          if (b.kind === "duo") return <Duo key={`d${i}`} a={b.a} b={b.b} />;
          return <Figure key={`f${i}`} mode={b.mode} img={b.img} />;
        })}
      </div>

      {cta && (
        <section className="relative isolate overflow-hidden bg-dbc-green-950 text-white">
          <Image
            src="/images/HeaderImage2.jpg"
            alt=""
            fill
            sizes="100vw"
            quality={60}
            className="-z-10 object-cover"
          />
          <div className="absolute inset-0 -z-10 bg-dbc-green-950/80" aria-hidden="true" />
          <div className="mx-auto grid max-w-6xl gap-8 px-4 py-20 sm:px-6 sm:py-24 lg:grid-cols-12 lg:items-end lg:px-8 lg:py-28">
            <div className="lg:col-span-7">
              <h2 className="text-display-lg text-balance font-serif">{cta.title}</h2>
            </div>
            <div className="lg:col-span-5">
              <p className="max-w-md text-base leading-relaxed text-dbc-earth-100 sm:text-lg">{cta.description}</p>
              <Link
                href={cta.linkHref}
                className="mt-8 inline-flex min-h-[52px] items-center gap-2 bg-dbc-gold-500 px-8 text-base font-semibold text-dbc-green-950 transition-colors hover:bg-dbc-gold-400"
              >
                {cta.linkText} <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
