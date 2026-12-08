import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ArticleMeta } from "./article-meta";
import { EditorialImage } from "./editorial-image";
import { excerpt, hrefFor, imageAlt, KINDS, type EditorialItem } from "@/lib/editorial";

/*
 * Article previews. Each is an <article> whose headline link is stretched over
 * the whole preview (after:absolute after:inset-0), so the entire block is
 * clickable while screen readers hear a single link named by the headline.
 */

const stretched =
  "after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-[3px] focus-visible:after:outline-offset-4 focus-visible:after:outline-dbc-gold-500";

function ReadCue({ kind, dark = false }: { kind: EditorialItem["kind"]; dark?: boolean }) {
  return (
    <span aria-hidden="true" className={`mt-5 inline-flex items-center gap-2 text-sm font-semibold ${dark ? "text-dbc-gold-300" : "text-dbc-green-800"}`}>
      {KINDS[kind].readLabel}
      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
    </span>
  );
}

/** Lead news article: photo and text side by side, headline at display size. */
export function NewsFeature({ item, priority = false, headingLevel = "h2" }: { item: EditorialItem; priority?: boolean; headingLevel?: "h2" | "h3" }) {
  const H = headingLevel;
  return (
    <article className="group relative grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-12">
      <div className="relative aspect-[3/2] overflow-hidden bg-dbc-green-100 lg:col-span-7">
        <EditorialImage src={item.featuredImageUrl} alt={imageAlt(item)} sizes="(min-width: 1280px) 720px, (min-width: 1024px) 58vw, 100vw" priority={priority} hover />
      </div>
      <div className="lg:col-span-5">
        <ArticleMeta category={item.categoryName ?? KINDS[item.kind].singular} publishedAt={item.publishedAt} precision={item.datePrecision} body={item.body} />
        <H className="mt-4 text-balance font-serif text-[clamp(1.875rem,1.4rem+2vw,3rem)] leading-[1.08] text-dbc-green-950">
          <Link href={hrefFor(item)} className={`transition-colors group-hover:text-dbc-green-700 ${stretched}`}>
            {item.title}
          </Link>
        </H>
        <p className="mt-5 text-lg leading-relaxed text-stone-600">{excerpt(item, 260)}</p>
        <ReadCue kind={item.kind} />
      </div>
    </article>
  );
}

/** Image-led preview used in pairs and grids. */
export function ImageCard({
  item,
  aspect = "aspect-[16/10]",
  sizes = "(min-width: 1024px) 50vw, 100vw",
  headingClass = "text-2xl/[1.2]",
  showExcerpt = true,
}: {
  item: EditorialItem;
  aspect?: string;
  sizes?: string;
  headingClass?: string;
  showExcerpt?: boolean;
}) {
  return (
    <article className="group relative">
      <div className={`relative overflow-hidden bg-dbc-green-100 ${aspect}`}>
        <EditorialImage src={item.featuredImageUrl} alt={imageAlt(item)} sizes={sizes} hover />
      </div>
      <ArticleMeta className="mt-5" category={item.categoryName ?? KINDS[item.kind].singular} publishedAt={item.publishedAt} precision={item.datePrecision} body={item.body} />
      <h3 className={`mt-3 text-balance font-serif text-dbc-green-950 ${headingClass}`}>
        <Link href={hrefFor(item)} className={`transition-colors group-hover:text-dbc-green-700 ${stretched}`}>
          {item.title}
        </Link>
      </h3>
      {showExcerpt && <p className="mt-3 line-clamp-3 text-base leading-relaxed text-stone-600">{excerpt(item)}</p>}
    </article>
  );
}

/** Horizontal editorial entry: small photo beside the text, for long lists. */
export function NewsRow({ item, compact = false }: { item: EditorialItem; compact?: boolean }) {
  const cols = compact
    ? "grid-cols-[6.5rem_minmax(0,1fr)] gap-4 sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-6"
    : "grid-cols-[6.5rem_minmax(0,1fr)] gap-4 sm:grid-cols-[12rem_minmax(0,1fr)] sm:gap-8 lg:grid-cols-[16rem_minmax(0,1fr)]";
  return (
    <article className={`group relative grid py-7 ${cols}`}>
      <div className="relative aspect-square overflow-hidden bg-dbc-green-100 sm:aspect-[4/3]">
        <EditorialImage src={item.featuredImageUrl} alt={imageAlt(item)} sizes="(min-width: 1024px) 256px, (min-width: 640px) 192px, 104px" hover />
      </div>
      <div className="min-w-0">
        <ArticleMeta category={item.categoryName ?? KINDS[item.kind].singular} publishedAt={item.publishedAt} precision={item.datePrecision} body={item.body} />
        <h3 className={`mt-2 text-balance font-serif text-dbc-green-950 ${compact ? "text-xl/[1.25]" : "text-xl/[1.25] sm:text-2xl/[1.2]"}`}>
          <Link href={hrefFor(item)} className={`transition-colors group-hover:text-dbc-green-700 ${stretched}`}>
            {item.title}
          </Link>
        </h3>
        {!compact && <p className="mt-2 hidden text-base leading-relaxed text-stone-600 sm:line-clamp-2">{excerpt(item, 200)}</p>}
      </div>
    </article>
  );
}

/** Immersive story lead: a full-width photograph with the headline set over it. */
export function StoryFeature({ item, priority = false }: { item: EditorialItem; priority?: boolean }) {
  return (
    <article className="group relative isolate flex min-h-[32rem] items-end overflow-hidden bg-dbc-green-950 text-white sm:min-h-[36rem] lg:min-h-[42rem]">
      <EditorialImage src={item.featuredImageUrl} alt={imageAlt(item)} sizes="100vw" priority={priority} className="-z-10" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-dbc-green-950 via-dbc-green-950/70 to-dbc-green-950/10" aria-hidden="true" />
      <div className="mx-auto w-full max-w-7xl px-4 pb-12 pt-32 sm:px-6 sm:pb-16 lg:px-8 lg:pb-20">
        <div className="max-w-3xl">
          <ArticleMeta dark category={item.categoryName ?? "Featured story"} publishedAt={item.publishedAt} precision={item.datePrecision} body={item.body} />
          <h2 className="mt-4 text-balance font-serif text-[clamp(2.25rem,1.5rem+3.4vw,4.25rem)] leading-[1.04]">
            <Link href={hrefFor(item)} className={stretched}>
              {item.title}
            </Link>
          </h2>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-dbc-earth-100">{excerpt(item, 240)}</p>
          <ReadCue kind={item.kind} dark />
        </div>
      </div>
    </article>
  );
}
