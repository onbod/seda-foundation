import type { Metadata } from "next";
import { api } from "@/lib/api";
import { SectionHeading } from "@/components/ui/section-heading";
import { NewsCard } from "@/components/ui/story-card";
import type { NewsDto } from "@dbc/types";

export const metadata: Metadata = {
  title: "News",
  description:
    "Latest news and updates from Dream Big for Children.",
};

const PAGE_SIZE = 12;

async function getNews(page: number): Promise<{ items: NewsDto[]; totalPages: number }> {
  try {
    const res = await api.news.list({ page, pageSize: PAGE_SIZE });
    return { items: res.items, totalPages: res.totalPages };
  } catch {
    return { items: [], totalPages: 0 };
  }
}

export default async function NewsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);
  const { items, totalPages } = await getNews(page);

  return (
    <>
      <section className="bg-dbc-green-950 py-20 text-white sm:py-24">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <h1 className="font-serif text-4xl font-bold sm:text-5xl">News</h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-dbc-earth-100">
            Updates, announcements and milestones from Dream Big for Children.
          </p>
        </div>
      </section>

      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {items.length > 0 ? (
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((n) => (
                <NewsCard key={n.id} article={n} />
              ))}
            </div>
          ) : (
            <div className="mx-auto max-w-xl text-center">
              <SectionHeading
                title="News coming soon"
                description="We'll be sharing updates here soon."
              />
            </div>
          )}

          {totalPages > 1 && (
            <nav className="mt-12 flex justify-center gap-2" aria-label="Pagination">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <a
                  key={p}
                  href={`/news?page=${p}`}
                  className={`rounded-md px-4 py-2 text-sm font-medium ${
                    p === page
                      ? "bg-dbc-green-700 text-white"
                      : "border border-stone-300 text-stone-700 hover:bg-stone-50"
                  }`}
                >
                  {p}
                </a>
              ))}
            </nav>
          )}
        </div>
      </section>
    </>
  );
}
