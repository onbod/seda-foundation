import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Search, X } from "lucide-react";
import type { CategoryDto } from "@dbc/types";
import { pageMetadata } from "@/lib/site";
import { listingHref, plainText, type EditorialItem } from "@/lib/editorial";
import { listCategories, listItems } from "@/lib/editorial-data";
import { Pagination } from "@/components/editorial/pagination";
import { NewsCarousel } from "@/components/home/news-carousel";
import { NewsCard, selectHomeNews, toSlide } from "@/components/home/news-section";
import { CategoryIcon } from "@/components/home/news-category-icon";
import { NewsletterForm } from "@/components/newsletter-form";
import { DEMO_NEWS, SHOW_NEWS_DEMO } from "@/content/news-demo";

export const metadata: Metadata = pageMetadata({
  title: "News & Updates",
  description:
    "News, announcements and updates from the Social and Economic Development for Africa Foundation (SEDA).",
  path: "/news",
});

const PAGE_SIZE = 9;

type Search = { q?: string; category?: string; sort?: string; page?: string };

type Data = {
  items: EditorialItem[];
  total: number;
  totalPages: number;
  failed: boolean;
  featured: EditorialItem[];
  categories: CategoryDto[];
  demo: boolean;
};

/** Local demo data (development only) filtered the way the API would. */
function demoData(q: string | undefined, category: string | undefined, sort: string, page: number): Data {
  let items = DEMO_NEWS;
  const term = q?.toLowerCase();
  if (term) items = items.filter((i) => `${i.title} ${i.summary ?? ""} ${plainText(i.body)}`.toLowerCase().includes(term));
  if (category) items = items.filter((i) => i.categorySlug === category);
  if (sort === "oldest") items = [...items].reverse();
  const seen = new Map<string, CategoryDto>();
  for (const i of DEMO_NEWS) {
    if (i.categorySlug && !seen.has(i.categorySlug)) {
      seen.set(i.categorySlug, { id: i.categorySlug, name: i.categoryName ?? i.categorySlug, slug: i.categorySlug } as CategoryDto);
    }
  }
  return {
    items: items.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    total: items.length,
    totalPages: Math.ceil(items.length / PAGE_SIZE),
    failed: false,
    featured: DEMO_NEWS.filter((i) => i.isFeatured),
    categories: [...seen.values()],
    demo: true,
  };
}

async function loadNews(q: string | undefined, category: string | undefined, sort: "newest" | "oldest", page: number, front: boolean): Promise<Data> {
  const [list, featured, categories] = await Promise.all([
    listItems("news", { page, pageSize: PAGE_SIZE, search: q, category, sort }),
    front ? listItems("news", { featured: true, pageSize: 5 }) : null,
    listCategories("news"),
  ]);
  // Development only: with no published news (or no backend running), preview demo articles.
  if (SHOW_NEWS_DEMO && list.total === 0) {
    const probe = (q || category) && !list.failed ? await listItems("news", { pageSize: 1 }) : list;
    if (probe.total === 0) return demoData(q, category, sort, page);
  }
  return {
    items: list.items,
    total: list.total,
    totalPages: list.totalPages,
    failed: list.failed,
    featured: featured?.items ?? [],
    categories,
    demo: false,
  };
}

export default async function NewsPage({ searchParams }: { searchParams: Promise<Search> }) {
  const sp = await searchParams;
  const q = sp.q?.trim() || undefined;
  const category = sp.category || undefined;
  const sort = sp.sort === "oldest" ? "oldest" : "newest";
  const page = Math.max(1, Number(sp.page) || 1);
  const filtered = Boolean(q || category || sort === "oldest");
  // The featured carousel and highlights only on the first, unfiltered page.
  const front = page === 1 && !filtered;

  const data = await loadNews(q, category, sort, page, front);
  const { slides, rest } = front ? selectHomeNews(data.featured, data.items) : { slides: [], rest: [] };
  const shown = new Set([...slides, ...rest].map((i) => i.id));
  const grid = data.items.filter((i) => !shown.has(i.id));
  const activeCategory = data.categories.find((c) => c.slug === category);
  const pageHref = (p: number) => listingHref("/news", { q, category, sort, page: p });
  const chipHref = (slug?: string) => listingHref("/news", { q, category: slug, sort });

  return (
    <>
      {/* ─── Header ─────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-seda-deep text-white" aria-labelledby="news-page-heading">
        <div className="mx-auto max-w-7xl px-4 pb-24 pt-14 sm:px-6 sm:pb-28 sm:pt-20 lg:px-8">
          <p className="flex items-center gap-3 text-sm font-bold uppercase tracking-[0.12em]">
            <span className="h-1 w-12 rounded-full bg-seda-lime" aria-hidden="true" />
            News &amp; Updates
          </p>
          <h1 id="news-page-heading" className="mt-4 font-serif text-[clamp(2.5rem,1.7rem+3.2vw,4.5rem)] font-extrabold leading-[1.02] tracking-tight">
            Latest from <span className="text-seda-lime">SEDA</span>
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/85">
            Announcements, programme updates and milestones from SEDA and the communities we work with.
          </p>

          {/* Search + sort: a plain GET form, so it works without JavaScript. */}
          <form action="/news" method="get" role="search" className="mt-9 flex max-w-3xl flex-col gap-3 rounded-2xl bg-white p-2 shadow-lg sm:flex-row sm:items-center">
            {category && <input type="hidden" name="category" value={category} />}
            <label htmlFor="news-search" className="sr-only">Search news</label>
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-stone-500" aria-hidden="true" />
              <input
                id="news-search"
                type="search"
                name="q"
                defaultValue={q}
                placeholder="Search headlines or keywords"
                className="min-h-[48px] w-full rounded-xl bg-transparent pl-12 pr-3 text-base text-stone-900 placeholder:text-stone-500 focus:outline-none focus:ring-2 focus:ring-seda-green/40"
              />
            </div>
            <label htmlFor="news-sort" className="sr-only">Sort</label>
            <select
              id="news-sort"
              name="sort"
              defaultValue={sort}
              className="min-h-[48px] rounded-xl border border-stone-200 bg-white px-3 text-base text-stone-900 focus:outline-none focus:ring-2 focus:ring-seda-green/40"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
            </select>
            <button type="submit" className="inline-flex min-h-[48px] items-center justify-center rounded-xl bg-seda-lime px-6 text-base font-bold text-seda-ink transition-colors hover:bg-[#A4F046]">
              Search
            </button>
          </form>
        </div>
        <svg className="absolute inset-x-0 -bottom-px h-10 w-full text-[#F7F9F6] dark:text-seda-ink sm:h-16" viewBox="0 0 1440 64" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 64V40C360 0 1080 0 1440 40v24z" fill="currentColor" />
        </svg>
      </section>

      <section className="bg-[#F7F9F6] pb-20 pt-10 dark:bg-seda-ink sm:pb-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {data.demo && (
            <p className="mb-6 rounded-xl border border-dashed border-seda-green/50 bg-white px-4 py-3 text-sm text-stone-700 dark:bg-white/5">
              <strong>Demo preview:</strong> these sample articles show only on your local development site until real news is published in the CMS.
            </p>
          )}

          {/* Category chips */}
          {data.categories.length > 0 && (
            <nav aria-label="News categories">
              <ul className="flex flex-wrap gap-2">
                <li>
                  <Link
                    href={chipHref(undefined)}
                    aria-current={!category ? "page" : undefined}
                    className={`inline-flex min-h-[40px] items-center rounded-full px-4 text-sm font-bold transition-colors ${
                      !category ? "bg-seda-deep text-white" : "bg-white text-seda-deep ring-1 ring-stone-200 hover:bg-[#DDF3D0] dark:bg-white/5 dark:text-white"
                    }`}
                  >
                    All news
                  </Link>
                </li>
                {data.categories.map((c) => {
                  const on = c.slug === category;
                  return (
                    <li key={c.slug}>
                      <Link
                        href={chipHref(c.slug)}
                        aria-current={on ? "page" : undefined}
                        className={`inline-flex min-h-[40px] items-center gap-2 rounded-full px-4 text-sm font-bold transition-colors ${
                          on ? "bg-seda-deep text-white" : "bg-white text-seda-deep ring-1 ring-stone-200 hover:bg-[#DDF3D0] dark:bg-white/5 dark:text-white"
                        }`}
                      >
                        <CategoryIcon slug={c.slug} className={`h-4 w-4 ${on ? "text-seda-lime" : "text-seda-green"}`} />
                        {c.name}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          )}

          {/* Result summary when searching or filtering */}
          {filtered && !data.failed && (
            <div className="mt-6 flex flex-wrap items-center gap-3 text-base text-stone-700" role="status">
              <span>
                {data.total === 0 ? "No articles match" : `${data.total} ${data.total === 1 ? "article" : "articles"}`}
                {q && <> for “{q}”</>}
                {activeCategory && <> in {activeCategory.name}</>}
                {sort === "oldest" && <>, oldest first</>}
              </span>
              <Link href="/news" className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-sm font-bold text-seda-deep ring-1 ring-stone-200 hover:bg-[#DDF3D0]">
                <X className="h-4 w-4" aria-hidden="true" /> Clear
              </Link>
            </div>
          )}

          {/* Featured carousel + highlights (first page only) */}
          {slides.length > 0 && (
            <div className="mt-10">
              <h2 className="sr-only">Featured news</h2>
              <div className="grid gap-5 lg:grid-cols-12">
                <div className={rest.length > 0 ? "lg:col-span-7" : "lg:col-span-12"}>
                  <NewsCarousel slides={slides.map(toSlide)} wide={rest.length === 0} />
                </div>
                {rest.length > 0 && (
                  <ul className="grid gap-5 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1 lg:grid-rows-2">
                    {rest.map((item) => (
                      <li key={item.id}>
                        <NewsCard item={item} />
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}

          {/* All articles */}
          {grid.length > 0 && (
            <div className="mt-14">
              <h2 className="flex items-center gap-4 font-serif text-[clamp(1.75rem,1.3rem+1.4vw,2.5rem)] font-extrabold text-seda-deep dark:text-white">
                <span className="h-1 w-12 rounded-full bg-seda-lime" aria-hidden="true" />
                {front ? "More news" : "Results"}
              </h2>
              <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {grid.map((item) => (
                  <li key={item.id}>
                    <NewsCard item={item} stacked />
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Empty and error states */}
          {!filtered && data.total === 0 && (
            <div className="mx-auto mt-10 max-w-2xl rounded-2xl bg-white p-10 text-center shadow-sm ring-1 ring-stone-200 dark:bg-white/5">
              <h2 className="font-serif text-3xl font-extrabold text-seda-deep dark:text-white">
                {data.failed ? "News is unavailable right now" : "No news yet"}
              </h2>
              <p className="mt-3 text-lg leading-relaxed text-stone-700">
                {data.failed
                  ? "We couldn't load our latest updates. Please try again shortly."
                  : "Updates and announcements from SEDA will be published here."}
              </p>
              <Link href="/stories" className="mt-6 inline-flex min-h-[44px] items-center gap-2 font-bold text-seda-deep underline underline-offset-4">
                Read our stories <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          )}
          {filtered && data.total === 0 && !data.failed && (
            <p className="mt-10 text-base text-stone-700">
              Try a different keyword or category, or{" "}
              <Link href="/news" className="font-bold text-seda-deep underline underline-offset-4">see all news</Link>.
            </p>
          )}

          <div className="mt-12">
            <Pagination page={page} totalPages={data.totalPages} hrefFor={pageHref} label="News" />
          </div>
        </div>
      </section>

      {/* ─── Newsletter ─────────────────────────────────────────────── */}
      <section className="bg-white py-16 dark:bg-seda-ink sm:py-20" aria-labelledby="news-newsletter-heading">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-8 rounded-2xl bg-seda-ink px-7 py-10 text-white sm:px-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <h2 id="news-newsletter-heading" className="font-serif text-[clamp(1.75rem,1.3rem+1.4vw,2.5rem)] font-extrabold leading-tight">
                Get SEDA news in your inbox
              </h2>
              <p className="mt-3 text-base leading-relaxed text-white/85">
                Updates from SEDA and the communities we work with. Unsubscribe at any time.
              </p>
            </div>
            <div className="lg:col-span-6">
              <NewsletterForm dark source="news" />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
