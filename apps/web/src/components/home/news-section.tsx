import Link from "next/link";
import Image from "next/image";
import { ArrowRight, CalendarDays } from "lucide-react";
import { EditorialImage } from "@/components/editorial/editorial-image";
import { CategoryIcon } from "@/components/home/news-category-icon";
import { NewsCarousel, type NewsSlide } from "@/components/home/news-carousel";
import { excerpt, hrefFor, imageAlt, type EditorialItem } from "@/lib/editorial";
import { dateTimeAttr, formatDate } from "@/lib/format";

const MAX_SLIDES = 5;
const SIDE_CARDS = 2;

/**
 * Chooses the homepage news. Featured articles (the CMS "Featured" toggle)
 * fill the carousel, newest first; with none featured, the newest article
 * leads on its own. The cards alongside are the next most recent articles
 * that are not featured, so nothing appears twice. Both lists come from the
 * public API, which only returns published articles that are already live.
 */
export function selectHomeNews(featured: EditorialItem[], latest: EditorialItem[]) {
  const slides = featured.filter((i) => i.isFeatured).slice(0, MAX_SLIDES);
  const lead = slides.length > 0 ? slides : latest.slice(0, 1);
  const shown = new Set(lead.map((i) => i.id));
  const rest = latest.filter((i) => !shown.has(i.id) && !i.isFeatured).slice(0, SIDE_CARDS);
  return { slides: lead, rest };
}

export function toSlide(item: EditorialItem): NewsSlide {
  const precision = item.datePrecision ?? "day";
  return {
    id: item.id,
    href: hrefFor(item),
    title: item.title,
    summary: excerpt(item, 200),
    image: item.featuredImageUrl ?? null,
    imageAlt: imageAlt(item),
    date: item.publishedAt ? formatDate(item.publishedAt, precision) : "",
    dateTime: item.publishedAt ? dateTimeAttr(item.publishedAt, precision) : "",
    category: item.categoryName ?? "News",
    categorySlug: item.categorySlug ?? null,
    isFeatured: item.isFeatured,
  };
}

/**
 * News card: photo with date badge, category, headline, summary and Read More.
 * Horizontal on large screens by default; `stacked` keeps it vertical (grids).
 */
export function NewsCard({ item, stacked = false, headingLevel = "h3" }: { item: EditorialItem; stacked?: boolean; headingLevel?: "h2" | "h3" }) {
  const s = toSlide(item);
  const H = headingLevel;
  return (
    <article className={`card-lift group relative flex h-full flex-col overflow-hidden rounded-2xl bg-white p-2.5 shadow-[0_8px_28px_rgba(3,39,30,0.08)] ring-1 ring-stone-200/70 transition-shadow hover:shadow-[0_12px_32px_rgba(3,39,30,0.14)] dark:bg-white/5 ${stacked ? "" : "lg:flex-row"}`}>
      <div className={`relative aspect-[16/10] shrink-0 overflow-hidden rounded-xl ${stacked ? "" : "lg:aspect-auto lg:w-[40%]"}`}>
        <EditorialImage src={s.image} alt={s.imageAlt} sizes="(min-width: 1024px) 240px, (min-width: 640px) 50vw, 100vw" hover />
        {s.date && (
          <time
            dateTime={s.dateTime}
            className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-seda-ink/85 px-3 py-1 text-xs font-semibold text-white"
          >
            <CalendarDays className="h-3.5 w-3.5 text-seda-lime" aria-hidden="true" />
            {s.date}
          </time>
        )}
      </div>
      <div className={`flex flex-1 flex-col px-3 pb-3 pt-4 ${stacked ? "" : "lg:px-5 lg:py-2"}`}>
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[#DDF3D0] px-3 py-1 text-xs font-bold text-seda-deep">
          <CategoryIcon slug={s.categorySlug} className="h-3.5 w-3.5" />
          {s.category}
        </span>
        <H className={`mt-3 font-serif text-lg font-extrabold leading-snug text-seda-deep dark:text-white ${stacked ? "" : "lg:mt-2 lg:text-base"}`}>
          <Link href={s.href} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:rounded-2xl focus-visible:after:outline focus-visible:after:outline-[3px] focus-visible:after:outline-seda-green">
            {s.title}
          </Link>
        </H>
        {s.summary && <p className={`mt-2 line-clamp-3 text-sm leading-relaxed text-stone-700 ${stacked ? "" : "lg:mt-1 lg:line-clamp-2"}`}>{s.summary}</p>}
        <span className={`mt-auto inline-flex items-center gap-2 pt-3 text-sm font-bold text-seda-deep dark:text-seda-lime ${stacked ? "" : "lg:pt-2"}`} aria-hidden="true">
          Read More <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
        </span>
      </div>
    </article>
  );
}

/**
 * Homepage "News & Updates": featured carousel on the left, the latest other
 * articles on the right. Renders nothing until an article is published.
 */
export function NewsSection({ featured, latest }: { featured: EditorialItem[]; latest: EditorialItem[] }) {
  const { slides, rest } = selectHomeNews(featured, latest);
  if (slides.length === 0) return null;

  return (
    <section aria-labelledby="news-heading" className="relative bg-[#F7F9F6] pt-20 dark:bg-seda-ink sm:pt-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="flex items-center gap-3 text-sm font-bold uppercase tracking-[0.08em] text-seda-deep dark:text-white">
              <span className="h-1 w-12 rounded-full bg-seda-lime" aria-hidden="true" />
              News &amp; Updates
            </p>
            <h2 id="news-heading" className="mt-3 font-serif text-[clamp(2.25rem,1.6rem+2.4vw,3.75rem)] font-extrabold leading-[1.05] tracking-tight text-seda-deep dark:text-white">
              Latest from SEDA
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-stone-700">
              The latest news and updates from SEDA and the communities we work with.
            </p>
          </div>
          <Link
            href="/news"
            className="inline-flex min-h-[52px] items-center gap-2.5 rounded-xl border-2 border-seda-deep px-6 text-base font-bold text-seda-deep transition-colors hover:bg-seda-deep hover:text-white dark:border-white dark:text-white"
          >
            View All News <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-12 grid gap-5 lg:grid-cols-12">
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

      {/* Landscape transition into the next section */}
      <div className="relative mt-16 h-24 overflow-hidden sm:mt-20 sm:h-32 lg:h-40" aria-hidden="true">
        <div className="absolute inset-x-0 bottom-0 top-1">
          <Image src="/images/hero/africa-landscape.jpg" alt="" fill sizes="100vw" className="object-cover object-[50%_62%]" />
        </div>
        <svg className="absolute inset-x-0 top-0 h-full w-full text-[#F7F9F6] dark:text-seda-ink" viewBox="0 0 1440 160" preserveAspectRatio="none">
          <path d="M0 0h1440v58c-120-30-250-46-390-12-150 37-260 2-400-22-160-27-300 14-430 44C150 92 60 84 0 70z" fill="currentColor" />
        </svg>
      </div>
    </section>
  );
}
