import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getArticle, getRelated } from "@/lib/editorial-data";
import { ArticlePage, articleMetadata } from "@/components/editorial/article-page";
import { STATIC_NEWS, getStaticArticle } from "@/content/static-news";

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const item = (await getArticle("news", slug)) ?? getStaticArticle(slug);
  if (!item) return { title: "Article not found", robots: { index: false } };
  return articleMetadata(item);
}

export default async function NewsArticlePage({ params }: Params) {
  const { slug } = await params;
  // News published in the CMS; content/news.json only when the CMS has no such article
  // (or the backend can't be reached).
  const item = await getArticle("news", slug);
  if (item) return <ArticlePage item={item} related={await getRelated(item)} />;
  const local = getStaticArticle(slug);
  if (!local) notFound();
  return <ArticlePage item={local} related={STATIC_NEWS.filter((i) => i.id !== local.id).slice(0, 3)} />;
}
