import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getArticle, getRelated } from "@/lib/editorial-data";
import { ArticlePage, articleMetadata } from "@/components/editorial/article-page";
import { DEMO_NEWS, getDemoArticle } from "@/content/news-demo";

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const item = getDemoArticle(slug) ?? (await getArticle("news", slug));
  if (!item) return { title: "Article not found", robots: { index: false } };
  return articleMetadata(item);
}

export default async function NewsArticlePage({ params }: Params) {
  const { slug } = await params;
  // Local demo articles (development only; see content/news-demo.ts).
  const demo = getDemoArticle(slug);
  if (demo) return <ArticlePage item={demo} related={DEMO_NEWS.filter((i) => i.id !== demo.id).slice(0, 3)} />;
  const item = await getArticle("news", slug);
  if (!item) notFound();
  const related = await getRelated(item);
  return <ArticlePage item={item} related={related} />;
}
