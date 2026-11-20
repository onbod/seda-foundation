import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { NewsCard } from "@/components/ui/story-card";
import type { NewsDto } from "@dbc/types";
import { ArrowLeft, Share2 } from "lucide-react";

async function getArticle(slug: string): Promise<NewsDto | null> {
  try {
    return await api.news.bySlug(slug);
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
  const article = await getArticle(slug);
  if (!article) return { title: "Article not found" };
  return {
    title: article.seoTitle ?? article.title,
    description: article.seoDescription ?? article.summary ?? undefined,
    openGraph: {
      title: article.seoTitle ?? article.title,
      description: article.seoDescription ?? article.summary ?? undefined,
      images: article.featuredImageUrl ? [article.featuredImageUrl] : undefined,
      type: "article",
    },
  };
}

export default async function NewsDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) notFound();

  let related: NewsDto[] = [];
  try {
    const res = await api.news.list({ pageSize: 4 });
    related = res.items.filter((n) => n.id !== article.id).slice(0, 3);
  } catch {
    related = [];
  }

  return (
    <>
      <article>
        <header className="bg-dbc-green-950 py-20 text-white">
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <Link href="/news" className="inline-flex items-center gap-2 text-sm text-dbc-earth-200 hover:text-white">
              <ArrowLeft className="h-4 w-4" /> All news
            </Link>
            <h1 className="mt-4 font-serif text-4xl font-bold leading-tight sm:text-5xl">
              {article.title}
            </h1>
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-dbc-earth-200">
              {article.publishedAt && <time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time>}
              {article.authorName && <span>By {article.authorName}</span>}
            </div>
          </div>
        </header>

        {article.featuredImageUrl && (
          <div className="mx-auto max-w-5xl px-4 sm:px-6">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={article.featuredImageUrl}
              alt={article.title}
              className="mt-10 aspect-[21/9] w-full rounded-xl object-cover"
            />
          </div>
        )}

        <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
          {article.summary && (
            <p className="mb-8 border-l-4 border-dbc-gold-400 pl-6 font-serif text-xl italic leading-relaxed text-stone-700">
              {article.summary}
            </p>
          )}
          <div className="prose-dbc" dangerouslySetInnerHTML={{ __html: article.body }} />

          <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-stone-200 pt-8">
            <p className="text-sm text-stone-500">Share this article:</p>
            <a
              href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(article.title)}&url=${encodeURIComponent(`https://dreambigforchildren.org/news/${article.slug}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-md border border-stone-300 px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50"
            >
              <Share2 className="h-4 w-4" /> Share
            </a>
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <section className="bg-dbc-earth-50 py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="font-serif text-2xl font-bold text-dbc-green-950">More news</h2>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((n) => (
                <NewsCard key={n.id} article={n} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
