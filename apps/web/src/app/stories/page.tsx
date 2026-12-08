import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/site";
import { listingHref, type EditorialItem } from "@/lib/editorial";
import { listCategories, listItems } from "@/lib/editorial-data";
import { PageHero } from "@/components/ui/page-hero";
import { Pagination } from "@/components/editorial/pagination";
import { ImageCard, StoryFeature } from "@/components/editorial/previews";

export const metadata: Metadata = pageMetadata({
  title: "Stories That Inspire Change",
  description:
    "Discover the people, communities and experiences behind the work of Dream Big for Children in Bo District, Sierra Leone.",
  path: "/stories",
});

const PAGE_SIZE = 9;

/*
 * Magazine mosaic: a repeating rhythm of tile sizes on a 12-column grid so the
 * page reads like a photo essay rather than a uniform card grid.
 */
const MOSAIC = [
  { span: "md:col-span-7", aspect: "aspect-[4/3]", heading: "text-2xl/[1.2] sm:text-3xl/[1.15]", sizes: "(min-width: 768px) 58vw, 100vw" },
  { span: "md:col-span-5 md:mt-24", aspect: "aspect-[4/5]", heading: "text-2xl/[1.2]", sizes: "(min-width: 768px) 42vw, 100vw" },
  { span: "md:col-span-4", aspect: "aspect-[4/5]", heading: "text-xl/[1.25]", sizes: "(min-width: 768px) 33vw, 100vw" },
  { span: "md:col-span-4 md:mt-16", aspect: "aspect-square", heading: "text-xl/[1.25]", sizes: "(min-width: 768px) 33vw, 100vw" },
  { span: "md:col-span-4", aspect: "aspect-[4/5]", heading: "text-xl/[1.25]", sizes: "(min-width: 768px) 33vw, 100vw" },
  { span: "md:col-span-8 md:col-start-3", aspect: "aspect-[16/9]", heading: "text-2xl/[1.2] sm:text-3xl/[1.15]", sizes: "(min-width: 768px) 67vw, 100vw" },
] as const;

type Search = { category?: string; page?: string };

export default async function StoriesPage({ searchParams }: { searchParams: Promise<Search> }) {
  const sp = await searchParams;
  const category = sp.category || undefined;
  const page = Math.max(1, Number(sp.page) || 1);
  const front = page === 1 && !category;

  const [list, featuredRes, categories] = await Promise.all([
    listItems("stories", { page, pageSize: PAGE_SIZE, category }),
    front ? listItems("stories", { featured: true, pageSize: 1 }) : null,
    listCategories("stories"),
  ]);

  let lead: EditorialItem | undefined;
  let rest = list.items;
  if (front) {
    lead = featuredRes?.items[0] ?? list.items[0];
    rest = list.items.filter((i) => i.id !== lead?.id);
  }
  const activeCategory = categories.find((c) => c.slug === category);
  const hrefFor = (p: number) => listingHref("/stories", { category, page: p });

  return (
    <>
      <PageHero
        title="Stories That Inspire Change"
        description="Discover the people, communities and experiences behind our work."
        image={{ src: "/images/Agri110.jpeg", position: "object-[50%_40%]" }}
      />

      {categories.length > 0 && (list.total > 0 || category) && (
        <nav aria-label="Story categories" className="border-b border-stone-300 bg-white">
          <ul className="mx-auto flex max-w-7xl flex-wrap gap-x-2 gap-y-2 px-4 py-4 sm:px-6 lg:px-8">
            {[{ slug: undefined, name: "All stories" }, ...categories].map((c) => {
              const active = c.slug === category;
              return (
                <li key={c.slug ?? "all"}>
                  <Link
                    href={listingHref("/stories", { category: c.slug })}
                    aria-current={active ? "page" : undefined}
                    className={`inline-flex min-h-[44px] items-center border px-4 text-sm font-semibold transition-colors ${
                      active
                        ? "border-dbc-green-900 bg-dbc-green-900 text-white"
                        : "border-stone-300 text-stone-800 hover:border-dbc-green-800 hover:text-dbc-green-900"
                    }`}
                  >
                    {c.name}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}

      {lead && (
        <section aria-label="Featured story">
          <StoryFeature item={lead} priority />
        </section>
      )}

      <section className="bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {category && !list.failed && (
            <p className="mb-10 text-base text-stone-700" role="status">
              {list.total === 0 ? "No stories in " : `${list.total} ${list.total === 1 ? "story" : "stories"} in `}
              {activeCategory?.name ?? "this category"}.{" "}
              <Link href="/stories" className="font-semibold text-dbc-green-800 underline underline-offset-4">
                Show all stories
              </Link>
            </p>
          )}

          {rest.length > 0 && (
            <>
              <h2 className="font-serif text-3xl/[1.15] text-dbc-green-950 sm:text-4xl/[1.15]">
                {activeCategory ? activeCategory.name : front ? "More stories" : "Stories"}
              </h2>
              <div className="mt-10 grid gap-x-8 gap-y-14 md:grid-cols-12 lg:gap-x-12 lg:gap-y-20">
                {rest.map((s, i) => {
                  const m = MOSAIC[i % MOSAIC.length]!;
                  return (
                    <div key={s.id} className={m.span}>
                      <ImageCard item={s} aspect={m.aspect} sizes={m.sizes} headingClass={m.heading} />
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {!category && list.total === 0 && (
            <div className="mx-auto max-w-2xl py-6 text-center">
              <h2 className="text-display-lg font-serif text-dbc-green-950">
                {list.failed ? "Stories are unavailable right now" : "Stories are on their way"}
              </h2>
              <p className="mt-4 text-lg leading-relaxed text-stone-600">
                {list.failed
                  ? "We couldn't load our stories. Please try again shortly."
                  : "We are gathering stories from the children, families and communities we work with in Bo District. They will be published here."}
              </p>
              <Link href="/our-work" className="mt-6 inline-flex min-h-[44px] items-center font-semibold text-dbc-green-800 underline underline-offset-4">
                See what we do
              </Link>
            </div>
          )}

          <Pagination page={page} totalPages={list.totalPages} hrefFor={hrefFor} label="Stories" />
        </div>
      </section>
    </>
  );
}
