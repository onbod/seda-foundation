import type { NewsDto, StoryDto } from "@dbc/types";

/**
 * Shared helpers for the News and Stories publishing experience.
 *
 * News reports what is happening in the organisation; Stories tell the human
 * experiences behind the work. Both come from the CMS through the public API,
 * which only ever returns published items.
 */

export type EditorialKind = "news" | "stories";

/** `placeholder` marks mock-up content from content/editorial-placeholders.ts. */
export type EditorialItem = (NewsDto | StoryDto) & {
  kind: EditorialKind;
  placeholder?: boolean;
  /** Show only the month or year of publishedAt when the exact day is unknown. */
  datePrecision?: "month" | "year";
};

export const KINDS = {
  news: {
    base: "/news",
    section: "News & Updates",
    singular: "News",
    readLabel: "Read article",
    backLabel: "All news",
  },
  stories: {
    base: "/stories",
    section: "Stories",
    singular: "Story",
    readLabel: "Read story",
    backLabel: "All stories",
  },
} as const satisfies Record<EditorialKind, Record<string, string>>;

export function hrefFor(item: { kind: EditorialKind; slug: string }): string {
  return `${KINDS[item.kind].base}/${item.slug}`;
}

/** Text content of an HTML body, with tags and entities flattened. */
export function plainText(html: string | null | undefined): string {
  if (!html) return "";
  return html
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

/** Estimated reading time in whole minutes (about 200 words a minute, minimum one). */
export function readingMinutes(html: string | null | undefined): number {
  const words = plainText(html).split(" ").filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

/** The summary, or the opening of the body when no summary was written. */
export function excerpt(item: { summary: string | null; body: string }, max = 220): string {
  const text = item.summary?.trim() || plainText(item.body);
  if (text.length <= max) return text;
  return text.slice(0, max).replace(/\s+\S*$/, "") + "…";
}

/**
 * True when an article was meaningfully edited after publication. Saves made
 * within a day of publishing are treated as part of the original release.
 */
export function wasUpdated(publishedAt: string | null, updatedAt: string | null): boolean {
  if (!publishedAt || !updatedAt) return false;
  return new Date(updatedAt).getTime() - new Date(publishedAt).getTime() > 24 * 60 * 60 * 1000;
}

/**
 * Whether next/image may optimise this URL. Site images and https or
 * localhost uploads are allowed by next.config; anything else is served as-is.
 */
export function canOptimise(src: string): boolean {
  return src.startsWith("/") || src.startsWith("https://") || src.startsWith("http://localhost");
}

/** Alt text for a featured image: the media library's alt text, never the headline. */
export function imageAlt(item: { featuredImageAlt?: string | null }): string {
  return item.featuredImageAlt?.trim() ?? "";
}

export function tag(items: ReadonlyArray<NewsDto | StoryDto>, kind: EditorialKind): EditorialItem[] {
  return items.map((i) => ({ ...i, kind }));
}

/** Builds a listing URL that keeps the current filters. */
export function listingHref(
  base: string,
  query: { q?: string; category?: string; sort?: string; page?: number },
): string {
  const p = new URLSearchParams();
  if (query.q) p.set("q", query.q);
  if (query.category) p.set("category", query.category);
  if (query.sort && query.sort !== "newest") p.set("sort", query.sort);
  if (query.page && query.page > 1) p.set("page", String(query.page));
  const s = p.toString();
  return s ? `${base}?${s}` : base;
}
