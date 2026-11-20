import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { StoryCard } from "@/components/ui/story-card";
import type { StoryDto } from "@dbc/types";
import { ArrowLeft, Share2 } from "lucide-react";

async function getStory(slug: string): Promise<StoryDto | null> {
  try {
    return await api.stories.bySlug(slug);
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const story = await getStory(slug);
  if (!story) return { title: "Story not found" };
  return {
    title: story.seoTitle ?? story.title,
    description: story.seoDescription ?? story.summary ?? undefined,
    openGraph: {
      title: story.seoTitle ?? story.title,
      description: story.seoDescription ?? story.summary ?? undefined,
      images: story.featuredImageUrl ? [story.featuredImageUrl] : undefined,
      type: "article",
    },
  };
}

export default async function StoryDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const story = await getStory(slug);
  if (!story) notFound();

  let related: StoryDto[] = [];
  try {
    const res = await api.stories.list({ pageSize: 4 });
    related = res.items.filter((s) => s.id !== story.id).slice(0, 3);
  } catch {
    related = [];
  }

  return (
    <>
      <article>
        <header className="bg-dbc-green-950 py-20 text-white">
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <Link href="/stories" className="inline-flex items-center gap-2 text-sm text-dbc-earth-200 hover:text-white">
              <ArrowLeft className="h-4 w-4" /> All stories
            </Link>
            <h1 className="mt-4 font-serif text-4xl font-bold leading-tight sm:text-5xl">
              {story.title}
            </h1>
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-dbc-earth-200">
              {story.publishedAt && <time dateTime={story.publishedAt}>{formatDate(story.publishedAt)}</time>}
              {story.authorName && <span>By {story.authorName}</span>}
            </div>
          </div>
        </header>

        {story.featuredImageUrl && (
          <div className="mx-auto max-w-5xl px-4 sm:px-6">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={story.featuredImageUrl}
              alt={story.title}
              className="mt-10 aspect-[21/9] w-full rounded-xl object-cover"
            />
          </div>
        )}

        <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
          {story.summary && (
            <p className="mb-8 border-l-4 border-dbc-gold-400 pl-6 font-serif text-xl italic leading-relaxed text-stone-700">
              {story.summary}
            </p>
          )}
          <div
            className="prose-dbc"
            dangerouslySetInnerHTML={{ __html: story.body }}
          />

          <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-stone-200 pt-8">
            <p className="text-sm text-stone-500">Share this story:</p>
            <a
              href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(story.title)}&url=${encodeURIComponent(`https://dreambigforchildren.org/stories/${story.slug}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-md border border-stone-300 px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50"
            >
              <Share2 className="h-4 w-4" /> Share
            </a>
          </div>
        </div>
      </article>

      <section className="bg-dbc-green-900 py-16 text-white">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <h2 className="font-serif text-2xl font-bold">Stand with children like those in this story</h2>
          <p className="mt-3 text-dbc-earth-100">
            Your gift helps Dream Big for Children reach more children across Bo District.
          </p>
          <Link
            href="/donate"
            className="mt-6 inline-flex rounded-md bg-dbc-gold-500 px-8 py-3.5 text-base font-semibold text-dbc-green-950 transition-colors hover:bg-dbc-gold-400"
          >
            Give Today
          </Link>
        </div>
      </section>

      {related.length > 0 && (
        <section className="bg-dbc-earth-50 py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="font-serif text-2xl font-bold text-dbc-green-950">More stories</h2>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((s) => (
                <StoryCard key={s.id} story={s} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
