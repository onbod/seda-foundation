import { cache } from "react";
import type { CategoryDto, Paginated } from "@dbc/types";
import { api, ApiError, type EditorialListParams } from "@/lib/api";
import { plainText, tag, type EditorialItem, type EditorialKind } from "@/lib/editorial";
import {
  NEWS_CATEGORIES,
  NEWS_PLACEHOLDERS,
  SHOW_PLACEHOLDERS,
  STORY_CATEGORIES,
  STORY_PLACEHOLDERS,
} from "@/content/editorial-placeholders";

/**
 * Server-side loaders for the News and Stories pages. The public API only
 * returns published content (and, for news, nothing scheduled for later).
 *
 * While a section has nothing published, the mock-up content in
 * content/editorial-placeholders.ts stands in for it (see SHOW_PLACEHOLDERS).
 */

type Listing = Paginated<EditorialItem> & { failed: boolean };

const client = (kind: EditorialKind) => (kind === "news" ? api.news : api.stories);

/**
 * Whether a section shows mock-up content: placeholders are on and the API
 * has nothing published for it (or cannot be reached). Checked once per request.
 */
const usePlaceholders = cache(async (kind: EditorialKind): Promise<boolean> => {
  if (!SHOW_PLACEHOLDERS) return false;
  try {
    const res = await client(kind).list({ pageSize: 1 });
    return res.total === 0;
  } catch {
    return true;
  }
});

function placeholderItems(kind: EditorialKind): EditorialItem[] {
  const items = kind === "news" ? NEWS_PLACEHOLDERS : STORY_PLACEHOLDERS;
  return tag(items, kind).map((i) => ({ ...i, placeholder: true }));
}

/** Applies the same search, filter, sort and paging the API does. */
function listPlaceholders(kind: EditorialKind, params: EditorialListParams): Listing {
  let items = placeholderItems(kind);
  const q = params.search?.trim().toLowerCase();
  if (q) items = items.filter((i) => `${i.title} ${i.summary ?? ""} ${plainText(i.body)}`.toLowerCase().includes(q));
  if (params.category) items = items.filter((i) => i.categorySlug === params.category);
  if (params.featured) items = items.filter((i) => i.isFeatured);
  if (params.sort === "oldest") items = [...items].reverse();
  const page = params.page ?? 1;
  const pageSize = params.pageSize ?? 12;
  return {
    items: items.slice((page - 1) * pageSize, page * pageSize),
    total: items.length,
    page,
    pageSize,
    totalPages: Math.ceil(items.length / pageSize),
    failed: false,
  };
}

/**
 * One article by slug, shared between generateMetadata and the page render.
 * Returns null only when the article does not exist (or is not published);
 * any other failure is thrown so an outage is not reported as a 404.
 */
export const getArticle = cache(async (kind: EditorialKind, slug: string): Promise<EditorialItem | null> => {
  if (await usePlaceholders(kind)) {
    const all = placeholderItems(kind);
    const idx = all.findIndex((i) => i.slug === slug);
    if (idx < 0) return null;
    const newer = all[idx - 1];
    const older = all[idx + 1];
    return {
      ...all[idx]!,
      newer: newer ? { title: newer.title, slug: newer.slug } : null,
      older: older ? { title: older.title, slug: older.slug } : null,
    };
  }
  try {
    const item = await client(kind).bySlug(slug);
    return { ...item, kind };
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return null;
    throw err;
  }
});

export async function listItems(kind: EditorialKind, params: EditorialListParams): Promise<Listing> {
  if (await usePlaceholders(kind)) return listPlaceholders(kind, params);
  try {
    const res = await client(kind).list(params);
    return { ...res, items: tag(res.items, kind), failed: false };
  } catch {
    return { items: [], total: 0, page: params.page ?? 1, pageSize: params.pageSize ?? 12, totalPages: 0, failed: true };
  }
}

export async function listCategories(kind: EditorialKind): Promise<CategoryDto[]> {
  if (await usePlaceholders(kind)) return kind === "news" ? NEWS_CATEGORIES : STORY_CATEGORIES;
  try {
    return await client(kind).categories();
  } catch {
    return [];
  }
}

/** Up to `count` related items: same category first, then the most recent. */
export async function getRelated(item: EditorialItem, count = 3): Promise<EditorialItem[]> {
  const [sameCategory, latest] = await Promise.all([
    item.categorySlug ? listItems(item.kind, { category: item.categorySlug, pageSize: count + 1 }) : null,
    listItems(item.kind, { pageSize: count + 1 }),
  ]);
  const seen = new Set([item.id]);
  const out: EditorialItem[] = [];
  for (const r of [...(sameCategory?.items ?? []), ...latest.items]) {
    if (seen.has(r.id)) continue;
    seen.add(r.id);
    out.push(r);
    if (out.length === count) break;
  }
  return out;
}
