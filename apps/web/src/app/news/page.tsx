import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/site";
import { listingHref, type EditorialItem } from "@/lib/editorial";
import { listCategories, listItems } from "@/lib/editorial-data";
import { PageHero } from "@/components/ui/page-hero";
import { ListingFilters } from "@/components/editorial/listing-filters";
import { Pagination } from "@/components/editorial/pagination";
import { ImageCard, NewsFeature, NewsRow } from "@/components/editorial/previews";

export const metadata: Metadata = pageMetadata({
  title: "News & Updates",
  description:
    "News, announcements and programme updates from Dream Big for Children in Bo District, Sierra Leone.",
  path: "/news",
});

const PAGE_SIZE = 10;

type Search = { q?: string; category?: string; sort?: string; page?: string };

export default async function NewsPage({ searchParams }: { searchParams: Promise<Search> }) {
  const sp = await searchParams;
  const q = sp.q?.trim() || undefined;
  const category = sp.category || undefined;
  const sort = sp.sort === "oldest" ? "oldest" : "newest";
  const page = Math.max(1, Number(sp.page) || 1);
  const filtered = Boolean(q || category || sort === "oldest");
  // The editorial front page (lead + pair) only on the first, unfiltered page.
  const front = page === 1 && !filtered;

  const [list, featuredRes, categories] = await Promise.all([
    listItems("news", { page, pageSize: PAGE_SIZE, search: q, category, sort }),
    front ? listItems("news", { featured: true, pageSize: 1 }) : null,
    listCategories("news"),
  ]);

  let lead: EditorialItem | undefined;
  let rest = list.items;
  if (front) {
    lead = featuredRes?.items[0] ?? list.items[0];
    rest = list.items.filter((i) => i.id !== lead?.id);
  }
  const pair = front ? rest.slice(0, 2) : [];
  const rows = front ? rest.slice(2) : rest;
  const activeCategory = categories.find((c) => c.slug === category);
  const hrefFor = (p: number) => listingHref("/news", { q, category, sort, page: p });

  return (
    <>
      <PageHero
        title="News & Updates"
        description="Announcements, programme updates and milestones from Dream Big for Children."
        image={{ src: "/images/Agri106.jpeg", position: "object-[50%_45%]" }}
      />

      <section className="bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {(list.total > 0 || filtered) && (
            <ListingFilters action="/news" label="news" categories={categories} q={q} category={category} sort={sort} />
          )}

          {filtered && !list.failed && (
            <p className="mt-8 text-base text-stone-700" role="status">
              {list.total === 0
                ? "No articles match your search."
                : `${list.total} ${list.total === 1 ? "article" : "articles"}`}
              {q && <> for “{q}”</>}
              {activeCategory && <> in {activeCategory.name}</>}
              {list.total === 0 && (
                <>
                  {" "}
                  <Link href="/news" className="font-semibold text-dbc-green-800 underline underline-offset-4">
                    Show all news
                  </Link>
                </>
              )}
            </p>
          )}

          {lead && (
            <div className="mt-12 sm:mt-16">
              <h2 className="sr-only">Featured news</h2>
              <NewsFeature item={lead} priority />
            </div>
          )}

          {pair.length > 0 && (
            <div className="mt-16 border-t border-stone-300 pt-12 sm:mt-20">
              <h2 className="sr-only">Latest news</h2>
              <div className="grid gap-12 md:grid-cols-2 md:gap-8 lg:gap-12">
                {pair.map((i) => (
                  <ImageCard key={i.id} item={i} sizes="(min-width: 768px) 50vw, 100vw" />
                ))}
              </div>
            </div>
          )}

          {rows.length > 0 && (
            <div className={front ? "mt-16 sm:mt-20" : "mt-10"}>
              {front && <h2 className="font-serif text-3xl/[1.15] text-dbc-green-950 sm:text-4xl/[1.15]">More news</h2>}
              {!front && <h2 className="sr-only">Results</h2>}
              <div className="mt-4 divide-y divide-stone-300 border-y border-stone-300">
                {rows.map((i) => (
                  <NewsRow key={i.id} item={i} />
                ))}
              </div>
            </div>
          )}

          {!filtered && list.total === 0 && (
            <div className="mx-auto max-w-2xl py-10 text-center">
              <h2 className="text-display-lg font-serif text-dbc-green-950">
                {list.failed ? "News is unavailable right now" : "No news yet"}
              </h2>
              <p className="mt-4 text-lg leading-relaxed text-stone-600">
                {list.failed
                  ? "We couldn't load our latest updates. Please try again shortly."
                  : "Updates and announcements from Dream Big for Children will be published here."}
              </p>
              <Link href="/stories" className="mt-6 inline-flex min-h-[44px] items-center font-semibold text-dbc-green-800 underline underline-offset-4">
                Read our stories
              </Link>
            </div>
          )}

          <Pagination page={page} totalPages={list.totalPages} hrefFor={hrefFor} label="News" />
        </div>
      </section>
    </>
  );
}
