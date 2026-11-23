import type { Metadata } from "next";
import Link from "next/link";
import { api } from "@/lib/api";
import { SectionHeading } from "@/components/ui/section-heading";
import { PageHero } from "@/components/ui/page-hero";
import { StoryCard } from "@/components/ui/story-card";
import type { StoryDto } from "@dbc/types";

export const metadata: Metadata = {
  title: "Stories",
  description:
    "Stories from children, families and communities served by Dream Big for Children in Bo District, Sierra Leone.",
};

const PAGE_SIZE = 12;

async function getStories(page: number): Promise<{ items: StoryDto[]; totalPages: number }> {
  try {
    const res = await api.stories.list({ page, pageSize: PAGE_SIZE });
    return { items: res.items, totalPages: res.totalPages };
  } catch {
    return { items: [], totalPages: 0 };
  }
}

export default async function StoriesPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);
  const { items, totalPages } = await getStories(page);

  return (
    <>
      <PageHero
        title="Stories"
        description="Real stories from the children, families and communities we serve in Bo District."
      />

      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {items.length > 0 ? (
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((s) => (
                <StoryCard key={s.id} story={s} />
              ))}
            </div>
          ) : (
            <div className="mx-auto max-w-xl text-center">
              <SectionHeading
                title="Stories coming soon"
                description="We're preparing stories from our communities. Check back soon."
              />
            </div>
          )}

          {totalPages > 1 && (
            <nav className="mt-12 flex justify-center gap-2" aria-label="Pagination">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <Link
                  key={p}
                  href={`/stories?page=${p}`}
                  className={`rounded-md px-4 py-2 text-sm font-medium ${
                    p === page
                      ? "bg-dbc-green-700 text-white"
                      : "border border-stone-300 text-stone-700 hover:bg-stone-50"
                  }`}
                >
                  {p}
                </Link>
              ))}
            </nav>
          )}
        </div>
      </section>
    </>
  );
}
