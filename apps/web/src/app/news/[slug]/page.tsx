import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getArticle, getRelated } from "@/lib/editorial-data";
import { ArticlePage, articleMetadata } from "@/components/editorial/article-page";
import { STATIC_NEWS, getStaticArticle } from "@/content/static-news";

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const item = getStaticArticle(slug) ?? (await getArticle("news", slug));
  if (!item) return { title: "Article not found", robots: { index: false } };
  return articleMetadata(item);
}

export default async function NewsArticlePage({ params }: Params) {
  const { slug } = await params;
  // Articles from content/news.json (until the CMS publishes news).
  const local = getStaticArticle(slug);
  if (local) return <ArticlePage item={local} related={STATIC_NEWS.filter((i) => i.id !== local.id).slice(0, 3)} />;
  const item = await getArticle("news", slug);
  if (!item) notFound();
  const related = await getRelated(item);
  return <ArticlePage item={item} related={related} />;
}
