import type { EditorialItem } from "@/lib/editorial";
import NEWS_JSON from "./news.json";

/**
 * News articles kept in content/news.json, shown in every environment
 * (production included) whenever the CMS has no published news or cannot be
 * reached. Once the backend and CMS publish news, CMS articles replace these.
 *
 * To add an article, copy an entry in news.json and edit it. List articles
 * newest first; set "featured": true to put one in the carousel.
 */
interface StaticArticle {
  slug: string;
  title: string;
  summary: string;
  /** HTML: <p>, <h2>, <strong>, <a>, ... */
  body: string;
  image: string;
  imageAlt: string;
  category: string;
  categorySlug: string;
  /** YYYY-MM-DD */
  publishedAt: string;
  featured?: boolean;
  gallery?: { url: string; alt: string; caption?: string }[];
}

const ARTICLES = NEWS_JSON as StaticArticle[];

function toItem(a: StaticArticle): EditorialItem {
  return {
    id: `static-${a.slug}`,
    slug: a.slug,
    kind: "news",
    title: a.title,
    summary: a.summary,
    body: a.body,
    featuredImageUrl: a.image,
    featuredImageAlt: a.imageAlt,
    categoryName: a.category,
    categorySlug: a.categorySlug,
    isFeatured: Boolean(a.featured),
    publishedAt: new Date(`${a.publishedAt}T09:00:00Z`).toISOString(),
  } as unknown as EditorialItem;
}

export const STATIC_NEWS: EditorialItem[] = ARTICLES.map(toItem);

/** A static article with its gallery and previous/next links, for the article page. */
export function getStaticArticle(slug: string): EditorialItem | null {
  const idx = ARTICLES.findIndex((a) => a.slug === slug);
  if (idx < 0) return null;
  const newer = STATIC_NEWS[idx - 1];
  const older = STATIC_NEWS[idx + 1];
  const gallery = (ARTICLES[idx]!.gallery ?? []).map((g, n) => ({
    id: `static-photo-${slug}-${n}`,
    url: g.url,
    alt: g.alt,
    caption: g.caption ?? null,
    width: null,
    height: null,
  }));
  return {
    ...STATIC_NEWS[idx]!,
    gallery,
    newer: newer ? { title: newer.title, slug: newer.slug } : null,
    older: older ? { title: older.title, slug: older.slug } : null,
  } as EditorialItem;
}

/** True for articles from news.json (likes stay in the browser; comments are not saved). */
export const isStaticArticle = (item: { id: string }) => item.id.startsWith("static-");
