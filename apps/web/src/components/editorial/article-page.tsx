import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { dateTimeAttr, formatDate } from "@/lib/format";
import { SITE_NAME, SITE_URL, DEFAULT_OG_IMAGE } from "@/lib/site";
import {
  excerpt,
  hrefFor,
  imageAlt,
  KINDS,
  listingHref,
  readingMinutes,
  wasUpdated,
  type EditorialItem,
} from "@/lib/editorial";
import { EditorialImage } from "./editorial-image";
import { ImageCard, NewsRow } from "./previews";
import { ShareLinks } from "./share-links";

/** Page metadata for a published article: canonical URL, share card and article dates. */
export function articleMetadata(item: EditorialItem): Metadata {
  const path = hrefFor(item);
  const title = item.seoTitle?.trim() || item.title;
  const description = item.seoDescription?.trim() || excerpt(item, 200);
  const image = item.socialImageUrl || item.featuredImageUrl || DEFAULT_OG_IMAGE;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "article",
      siteName: SITE_NAME,
      locale: "en_GB",
      url: path,
      title,
      description,
      images: [image],
      publishedTime: item.publishedAt ?? undefined,
      modifiedTime: item.updatedAt ?? undefined,
      authors: item.authorName ? [item.authorName] : [SITE_NAME],
      section: item.categoryName ?? KINDS[item.kind].singular,
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
    // Mock-up content must never be indexed.
    ...(item.placeholder ? { robots: { index: false, follow: false } } : {}),
  };
}

/** NewsArticle for news, Article for stories. `<` is escaped so content cannot close the script tag. */
function structuredData(item: EditorialItem): string {
  const url = `${SITE_URL}${hrefFor(item)}`;
  const image = item.featuredImageUrl || item.socialImageUrl;
  const data = {
    "@context": "https://schema.org",
    "@type": item.kind === "news" ? "NewsArticle" : "Article",
    headline: item.title.slice(0, 110),
    description: excerpt(item, 200),
    mainEntityOfPage: url,
    url,
    ...(image ? { image: [image.startsWith("/") ? `${SITE_URL}${image}` : image] } : {}),
    datePublished: item.publishedAt ?? undefined,
    dateModified: item.updatedAt ?? item.publishedAt ?? undefined,
    ...(item.categoryName ? { articleSection: item.categoryName } : {}),
    author: item.authorName
      ? { "@type": "Person", name: item.authorName }
      : { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
      logo: { "@type": "ImageObject", url: `${SITE_URL}/images/logo.jpeg` },
    },
  };
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

/** Keep the photo's own shape, within a range that suits a reading page. */
function heroAspect(item: EditorialItem): string {
  const w = item.featuredImageWidth;
  const h = item.featuredImageHeight;
  if (!w || !h) return "16 / 9";
  const ratio = Math.min(21 / 9, Math.max(4 / 3, w / h));
  return `${ratio}`;
}

export function ArticlePage({ item, related }: { item: EditorialItem; related: EditorialItem[] }) {
  const k = KINDS[item.kind];
  const path = hrefFor(item);
  const updated = wasUpdated(item.publishedAt, item.updatedAt);
  const categoryHref = item.categorySlug ? listingHref(k.base, { category: item.categorySlug }) : null;
  const [firstRelated, ...moreRelated] = related;

  return (
    <>
      <article>
        {/* ─── Header ─────────────────────────────────────────────── */}
        <header className="bg-white pb-10 pt-10 sm:pb-14 sm:pt-14">
          <div className="mx-auto max-w-4xl px-4 sm:px-6">
            <nav aria-label="Breadcrumb">
              <ol className="flex flex-wrap items-center gap-x-2 text-sm text-stone-600">
                <li>
                  <Link href={k.base} className="inline-flex min-h-[44px] items-center gap-2 font-semibold text-dbc-green-800 hover:text-dbc-green-950">
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {k.backLabel}
                  </Link>
                </li>
                {categoryHref && (
                  <>
                    <li aria-hidden="true">/</li>
                    <li>
                      <Link href={categoryHref} className="inline-flex min-h-[44px] items-center font-semibold uppercase tracking-[0.14em] text-dbc-green-700 hover:text-dbc-green-950">
                        {item.categoryName}
                      </Link>
                    </li>
                  </>
                )}
              </ol>
            </nav>

            <h1 className="mt-6 text-balance font-serif text-[clamp(2.25rem,1.6rem+3vw,4rem)] leading-[1.06] text-dbc-green-950">
              {item.title}
            </h1>
            {item.summary && (
              <p className="mt-6 max-w-3xl text-xl leading-relaxed text-stone-700 sm:text-[1.375rem] sm:leading-relaxed">
                {item.summary}
              </p>
            )}

            <dl className="mt-8 flex flex-wrap gap-x-8 gap-y-3 border-t border-stone-300 pt-5 text-sm">
              <div>
                <dt className="sr-only">By</dt>
                <dd className="font-semibold text-stone-900">{item.authorName || SITE_NAME}</dd>
              </div>
              {item.publishedAt && (
                <div className="flex gap-1.5 text-stone-600">
                  <dt>Published</dt>
                  <dd>
                    <time dateTime={dateTimeAttr(item.publishedAt, item.datePrecision)}>{formatDate(item.publishedAt, item.datePrecision)}</time>
                  </dd>
                </div>
              )}
              {updated && (
                <div className="flex gap-1.5 text-stone-600">
                  <dt>Updated</dt>
                  <dd>
                    <time dateTime={item.updatedAt}>{formatDate(item.updatedAt)}</time>
                  </dd>
                </div>
              )}
              <div className="text-stone-600">
                <dt className="sr-only">Reading time</dt>
                <dd>{readingMinutes(item.body)} min read</dd>
              </div>
            </dl>
          </div>
        </header>

        {/* ─── Featured image ─────────────────────────────────────── */}
        {item.featuredImageUrl && (
          <figure className="mx-auto max-w-6xl sm:px-6 lg:px-8">
            <div className="relative overflow-hidden bg-dbc-green-100" style={{ aspectRatio: heroAspect(item) }}>
              <EditorialImage
                src={item.featuredImageUrl}
                alt={imageAlt(item)}
                sizes="(min-width: 1280px) 1152px, 100vw"
                priority
              />
            </div>
            {item.featuredImageCaption && (
              <figcaption className="mt-3 px-4 text-sm leading-snug text-stone-600 sm:px-0">{item.featuredImageCaption}</figcaption>
            )}
          </figure>
        )}

        {/* ─── Body ───────────────────────────────────────────────── */}
        <div className="mx-auto max-w-[44rem] px-4 pb-16 pt-12 sm:px-6 sm:pt-16">
          <div className="prose-dbc prose-article" dangerouslySetInnerHTML={{ __html: item.body }} />

          {item.tags && item.tags.length > 0 && (
            <div className="mt-12">
              <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-stone-600">Topics</h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {item.tags.map((t) => (
                  <li key={t} className="border border-stone-300 px-3 py-1 text-sm text-stone-700">
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-12 border-t border-stone-300 pt-8">
            <ShareLinks url={`${SITE_URL}${path}`} title={item.title} />
          </div>

          {/* Previous / next in publication order */}
          {(item.newer || item.older) && (
            <nav aria-label={`More ${item.kind === "news" ? "news" : "stories"}`} className="mt-10 grid gap-6 border-t border-stone-300 pt-8 sm:grid-cols-2">
              {item.older ? (
                <Link href={`${k.base}/${item.older.slug}`} rel="prev" className="group block">
                  <span className="inline-flex items-center gap-2 text-sm font-semibold text-dbc-green-800">
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Previous {k.singular.toLowerCase()}
                  </span>
                  <span className="mt-2 block font-serif text-lg/[1.3] text-dbc-green-950 group-hover:text-dbc-green-700">{item.older.title}</span>
                </Link>
              ) : (
                <span />
              )}
              {item.newer && (
                <Link href={`${k.base}/${item.newer.slug}`} rel="next" className="group block sm:text-right">
                  <span className="inline-flex items-center gap-2 text-sm font-semibold text-dbc-green-800">
                    Next {k.singular.toLowerCase()} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="mt-2 block font-serif text-lg/[1.3] text-dbc-green-950 group-hover:text-dbc-green-700">{item.newer.title}</span>
                </Link>
              )}
            </nav>
          )}

          <div className="mt-10 flex flex-wrap gap-x-6 gap-y-2 border-t border-stone-300 pt-6 text-sm font-semibold">
            <Link href={k.base} className="inline-flex min-h-[44px] items-center gap-2 text-dbc-green-800 hover:text-dbc-green-950">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {k.backLabel}
            </Link>
            {categoryHref && (
              <Link href={categoryHref} className="inline-flex min-h-[44px] items-center text-dbc-green-800 hover:text-dbc-green-950">
                More in {item.categoryName}
              </Link>
            )}
          </div>
        </div>

        {!item.placeholder && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredData(item) }} />}
      </article>

      {/* ─── Support band ─────────────────────────────────────────── */}
      <section className="bg-dbc-green-950 py-16 text-white sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:items-end lg:px-8">
          <div className="lg:col-span-7">
            <h2 className="text-display-lg text-balance font-serif">Support children in Bo District</h2>
            <p className="mt-4 max-w-xl text-lg leading-relaxed text-dbc-earth-100">
              Your gift helps Dream Big for Children reach more children and families.
            </p>
          </div>
          <div className="flex flex-wrap gap-4 lg:col-span-5 lg:justify-end">
            <Link href="/donate" className="inline-flex min-h-[48px] items-center bg-dbc-gold-500 px-7 text-sm font-semibold text-dbc-green-950 hover:bg-dbc-gold-400">
              Donation
            </Link>
            <Link href="/get-involved" className="inline-flex min-h-[48px] items-center border border-white/60 px-7 text-sm font-semibold text-white hover:bg-white/10">
              Get Involved
            </Link>
          </div>
        </div>
      </section>

      {/* ─── Related ──────────────────────────────────────────────── */}
      {firstRelated && (
        <section className="bg-dbc-earth-50 py-16 sm:py-24" aria-labelledby="related-heading">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 id="related-heading" className="text-display-lg font-serif text-dbc-green-950">
                {item.kind === "news" ? "More news" : "More stories"}
              </h2>
              <Link href={k.base} className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-dbc-green-800 hover:text-dbc-green-950">
                View all <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="mt-10 grid gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-7">
                <ImageCard item={firstRelated} aspect="aspect-[3/2]" sizes="(min-width: 1024px) 58vw, 100vw" headingClass="text-[1.75rem]/[1.15]" />
              </div>
              {moreRelated.length > 0 && (
                <div className="divide-y divide-stone-300 border-y border-stone-300 lg:col-span-5 lg:self-start">
                  {moreRelated.map((r) => (
                    <NewsRow key={r.id} item={r} compact />
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
