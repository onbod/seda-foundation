import Link from "next/link";
import { Search } from "lucide-react";
import type { CategoryDto } from "@dbc/types";

/**
 * Search, category and sort controls. A plain GET form, so it works without
 * JavaScript, keeps results shareable by URL and is fully keyboard operable.
 */
export function ListingFilters({
  action,
  label,
  categories,
  q,
  category,
  sort,
}: {
  action: string;
  /** e.g. "news" or "stories", used in labels. */
  label: string;
  categories: CategoryDto[];
  q?: string;
  category?: string;
  sort?: string;
}) {
  const active = Boolean(q || category || (sort && sort !== "newest"));
  return (
    <form action={action} method="get" role="search" aria-label={`Search and filter ${label}`} className="border-y border-stone-300 py-5">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_14rem_12rem_auto] lg:items-end">
        <div className="sm:col-span-2 lg:col-span-1">
          <label htmlFor={`${label}-q`} className="block text-sm font-semibold text-stone-800">
            Search {label}
          </label>
          <div className="relative mt-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-500" aria-hidden="true" />
            <input
              id={`${label}-q`}
              name="q"
              type="search"
              defaultValue={q}
              placeholder="Headline or keyword"
              className="min-h-[44px] w-full border border-stone-300 bg-white py-2 pl-9 pr-3 text-base text-stone-900 placeholder:text-stone-500 focus:border-dbc-green-700"
            />
          </div>
        </div>
        {categories.length > 0 && (
          <div>
            <label htmlFor={`${label}-category`} className="block text-sm font-semibold text-stone-800">
              Category
            </label>
            <select
              id={`${label}-category`}
              name="category"
              defaultValue={category ?? ""}
              className="mt-2 min-h-[44px] w-full border border-stone-300 bg-white px-3 text-base text-stone-900 focus:border-dbc-green-700"
            >
              <option value="">All categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        )}
        <div>
          <label htmlFor={`${label}-sort`} className="block text-sm font-semibold text-stone-800">
            Order
          </label>
          <select
            id={`${label}-sort`}
            name="sort"
            defaultValue={sort === "oldest" ? "oldest" : "newest"}
            className="mt-2 min-h-[44px] w-full border border-stone-300 bg-white px-3 text-base text-stone-900 focus:border-dbc-green-700"
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
          </select>
        </div>
        <div className="flex items-center gap-4 sm:col-span-2 lg:col-span-1">
          <button
            type="submit"
            className="min-h-[44px] bg-dbc-green-800 px-6 text-sm font-semibold text-white transition-colors hover:bg-dbc-green-900"
          >
            Apply
          </button>
          {active && (
            <Link href={action} className="inline-flex min-h-[44px] items-center text-sm font-semibold text-dbc-green-800 underline underline-offset-4">
              Clear
            </Link>
          )}
        </div>
      </div>
    </form>
  );
}
