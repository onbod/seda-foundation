import Link from "next/link";
import type { StoryDto, NewsDto } from "@dbc/types";
import { formatDate } from "@/lib/format";
import { ArrowRight } from "lucide-react";

const fallbackImage =
  "data:image/svg+xml," +
  encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='800' height='500'><rect fill='#1a4837' width='800' height='500'/><text x='50%' y='50%' fill='#d9a03a' font-family='serif' font-size='28' text-anchor='middle'>Dream Big for Children</text></svg>`,
  );

export function StoryCard({ story }: { story: StoryDto }) {
  return (
    <Link
      href={`/stories/${story.slug}`}
      className="group flex flex-col overflow-hidden rounded-lg border border-stone-200 bg-white transition-shadow hover:shadow-lg"
    >
      <div className="aspect-[16/10] overflow-hidden bg-dbc-green-100">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={story.featuredImageUrl ?? fallbackImage}
          alt={story.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-medium uppercase tracking-wide text-dbc-green-600">
          {formatDate(story.publishedAt)}
        </p>
        <h3 className="mt-2 font-serif text-xl font-semibold text-dbc-green-950 group-hover:text-dbc-green-700">
          {story.title}
        </h3>
        {story.summary && (
          <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-stone-600">
            {story.summary}
          </p>
        )}
        <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-dbc-green-700">
          Read story <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  );
}

export function NewsCard({ article }: { article: NewsDto }) {
  return (
    <Link
      href={`/news/${article.slug}`}
      className="group flex flex-col overflow-hidden rounded-lg border border-stone-200 bg-white transition-shadow hover:shadow-lg"
    >
      <div className="aspect-[16/9] overflow-hidden bg-dbc-green-100">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={article.featuredImageUrl ?? fallbackImage}
          alt={article.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-medium uppercase tracking-wide text-dbc-green-600">
          {formatDate(article.publishedAt)}
        </p>
        <h3 className="mt-2 font-serif text-lg font-semibold text-dbc-green-950 group-hover:text-dbc-green-700">
          {article.title}
        </h3>
        {article.summary && (
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-stone-600">
            {article.summary}
          </p>
        )}
      </div>
    </Link>
  );
}
