import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CalendarDays, Clock3, Heart, MessageCircle, UserRound } from "lucide-react";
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
import { ArticleEngagement } from "./article-engagement";
import { ArticleGallery, type GalleryPhoto } from "./article-gallery";
import { CategoryIcon } from "@/components/home/news-category-icon";
import { NewsCard } from "@/components/home/news-section";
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
      logo: { "@type": "ImageObject", url: `${SITE_URL}/assets/brand/seda-logo.png` },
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
  const isNews = item.kind === "news";
  // Featured photo first, then the article's gallery photos (news only).
  const gallery: GalleryPhoto[] = [
    ...(item.featuredImageUrl ? [{ url: item.featuredImageUrl, alt: imageAlt(item), caption: item.featuredImageCaption }] : []),
    ...(item.gallery ?? [])
      .filter((g) => g.url !== item.featuredImageUrl)
      .map((g) => ({ url: g.url, alt: g.alt || `Photo from “${item.title}”`, caption: g.caption })),
  ];

  return (
    <>
      <article>
        {/* ─── Header: dark green band ────────────────────────────── */}
        <header className="relative overflow-hidden bg-seda-deep pb-28 pt-8 text-white sm:pb-36 sm:pt-10">
          <div className="mx-auto max-w-4xl px-4 sm:px-6">
            <nav aria-label="Breadcrumb">
              <ol className="flex flex-wrap items-center gap-x-2 text-sm text-white/70">
                <li>
                  <Link href={k.base} className="inline-flex min-h-[44px] items-center gap-2 font-semibold text-white hover:text-seda-lime">
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {k.backLabel}
                  </Link>
                </li>
                {categoryHref && (
                  <>
                    <li aria-hidden="true">/</li>
                    <li>
                      <Link href={categoryHref} className="inline-flex min-h-[44px] items-center font-semibold text-white/85 hover:text-seda-lime">
                        {item.categoryName}
                      </Link>
                    </li>
                  </>
                )}
              </ol>
            </nav>

            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-2 rounded-full bg-[#DDF3D0] px-3.5 py-1.5 text-sm font-bold text-seda-deep">
                <CategoryIcon slug={item.categorySlug ?? null} className="h-4 w-4" />
                {item.categoryName ?? k.singular}
              </span>
              {item.publishedAt && (
                <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-sm font-semibold">
                  <CalendarDays className="h-4 w-4 text-seda-lime" aria-hidden="true" />
                  <time dateTime={dateTimeAttr(item.publishedAt, item.datePrecision)}>{formatDate(item.publishedAt, item.datePrecision)}</time>
                </span>
              )}
              {item.isFeatured && (
                <span className="rounded-full bg-seda-lime px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-[0.08em] text-seda-ink">Featured</span>
              )}
            </div>

            <h1 className="mt-5 text-balance font-serif text-[clamp(2.1rem,1.5rem+2.8vw,3.75rem)] font-extrabold leading-[1.08] tracking-tight">
              {item.title}
            </h1>
            {item.summary && (
              <p className="mt-5 max-w-3xl text-lg leading-relaxed text-white/85 sm:text-xl sm:leading-relaxed">{item.summary}</p>
            )}

            <dl className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-white/80">
              <div className="flex items-center gap-2">
                <dt className="sr-only">By</dt>
                <UserRound className="h-4 w-4 text-seda-lime" aria-hidden="true" />
                <dd className="font-semibold text-white">{item.authorName || SITE_NAME}</dd>
              </div>
              <div className="flex items-center gap-2">
                <dt className="sr-only">Reading time</dt>
                <Clock3 className="h-4 w-4 text-seda-lime" aria-hidden="true" />
                <dd>{readingMinutes(item.body)} min read</dd>
              </div>
              {updated && (
                <div className="flex gap-1.5">
                  <dt>Updated</dt>
                  <dd>
                    <time dateTime={item.updatedAt}>{formatDate(item.updatedAt)}</time>
                  </dd>
                </div>
              )}
              {isNews && (
                <div>
                  <dt className="sr-only">Comments</dt>
                  <dd>
                    <a href="#comments" className="inline-flex min-h-[44px] items-center gap-2 font-semibold text-white underline-offset-4 hover:underline">
                      <MessageCircle className="h-4 w-4 text-seda-lime" aria-hidden="true" /> Likes &amp; comments
                    </a>
                  </dd>
                </div>
              )}
            </dl>
          </div>
        </header>

        {/* ─── Featured image, overlapping the header ─────────────── */}
        {gallery.length > 1 ? (
          <div className="relative mx-auto -mt-20 max-w-5xl px-4 sm:-mt-28 sm:px-6 lg:px-8">
            <ArticleGallery photos={gallery} />
          </div>
        ) : (
        <figure className="relative mx-auto -mt-20 max-w-5xl px-4 sm:-mt-28 sm:px-6 lg:px-8">
          <div
            className="relative overflow-hidden rounded-3xl bg-seda-ink shadow-[0_18px_40px_rgba(3,39,30,0.18)]"
            style={{ aspectRatio: item.featuredImageUrl ? heroAspect(item) : "21 / 9" }}
          >
            <EditorialImage src={item.featuredImageUrl} alt={imageAlt(item)} sizes="(min-width: 1024px) 960px, 100vw" priority />
          </div>
          {item.featuredImageCaption && (
            <figcaption className="mt-3 text-sm leading-snug text-stone-600">{item.featuredImageCaption}</figcaption>
          )}
        </figure>
        )}

        {/* ─── Body ───────────────────────────────────────────────── */}
        <div className="mx-auto max-w-[44rem] px-4 pb-16 pt-12 sm:px-6 sm:pt-14">
          <div className="prose-dbc prose-article" dangerouslySetInnerHTML={{ __html: item.body }} />

          {item.tags && item.tags.length > 0 && (
            <div className="mt-12">
              <h2 className="text-sm font-bold uppercase tracking-[0.12em] text-stone-600">Topics</h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {item.tags.map((t) => (
                  <li key={t} className="rounded-full bg-[#DDF3D0] px-3.5 py-1 text-sm font-semibold text-seda-deep">
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-12 border-t border-stone-300 pt-8">
            <ShareLinks url={`${SITE_URL}${path}`} title={item.title} />
          </div>

          {isNews && <ArticleEngagement slug={item.slug} title={item.title} demo={item.id.startsWith("static-")} />}

          {/* Previous / next in publication order */}
          {(item.newer || item.older) && (
            <nav aria-label={`More ${isNews ? "news" : "stories"}`} className="mt-12 grid gap-4 sm:grid-cols-2">
              {item.older ? (
                <Link href={`${k.base}/${item.older.slug}`} rel="prev" className="group block rounded-2xl bg-[#F7F9F6] p-5 ring-1 ring-stone-200 transition-colors hover:bg-[#DDF3D0] dark:bg-white/5">
                  <span className="inline-flex items-center gap-2 text-sm font-bold text-seda-green">
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Previous {k.singular.toLowerCase()}
                  </span>
                  <span className="mt-2 block font-serif text-lg/[1.3] font-extrabold text-seda-deep dark:text-white">{item.older.title}</span>
                </Link>
              ) : (
                <span className="hidden sm:block" />
              )}
              {item.newer && (
                <Link href={`${k.base}/${item.newer.slug}`} rel="next" className="group block rounded-2xl bg-[#F7F9F6] p-5 ring-1 ring-stone-200 transition-colors hover:bg-[#DDF3D0] dark:bg-white/5 sm:text-right">
                  <span className="inline-flex items-center gap-2 text-sm font-bold text-seda-green">
                    Next {k.singular.toLowerCase()} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="mt-2 block font-serif text-lg/[1.3] font-extrabold text-seda-deep dark:text-white">{item.newer.title}</span>
                </Link>
              )}
            </nav>
          )}
        </div>

        {!item.placeholder && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredData(item) }} />}
      </article>

      {/* ─── Related ──────────────────────────────────────────────── */}
      {related.length > 0 && (
        <section className="bg-[#F7F9F6] py-16 dark:bg-seda-ink sm:py-20" aria-labelledby="related-heading">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 id="related-heading" className="flex items-center gap-4 font-serif text-[clamp(1.75rem,1.3rem+1.4vw,2.5rem)] font-extrabold text-seda-deep dark:text-white">
                <span className="h-1 w-12 rounded-full bg-seda-lime" aria-hidden="true" />
                {isNews ? "More news" : "More stories"}
              </h2>
              <Link href={k.base} className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border-2 border-seda-deep px-5 text-sm font-bold text-seda-deep transition-colors hover:bg-seda-deep hover:text-white dark:border-white dark:text-white">
                View all <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.slice(0, 3).map((r) => (
                <li key={r.id}>
                  <NewsCard item={r} stacked />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* ─── Support band ─────────────────────────────────────────── */}
      <section className="bg-white py-16 dark:bg-seda-ink sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-6 rounded-2xl bg-seda-ink px-7 py-10 text-white sm:px-12 lg:grid-cols-12 lg:gap-8">
            <h2 className="text-balance font-serif text-[clamp(1.75rem,1.3rem+1.4vw,2.5rem)] font-extrabold leading-tight lg:col-span-5">
              Support SEDA&apos;s work
            </h2>
            <p className="text-base leading-relaxed text-white/85 lg:col-span-4 lg:border-l lg:border-white/25 lg:pl-8">
              Your support helps SEDA advance sustainable social and economic development across African communities.
            </p>
            <div className="flex flex-wrap gap-3 lg:col-span-3 lg:justify-end">
              <Link href="/donate" className="inline-flex min-h-[48px] items-center gap-2 rounded-lg bg-seda-lime px-6 text-base font-bold text-seda-ink transition-colors hover:bg-[#A4F046]">
                <Heart className="h-5 w-5" aria-hidden="true" /> Donate
              </Link>
              <Link href="/get-involved" className="inline-flex min-h-[48px] items-center rounded-lg border-2 border-white/80 px-6 text-base font-bold text-white transition-colors hover:bg-white/10">
                Get Involved
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
