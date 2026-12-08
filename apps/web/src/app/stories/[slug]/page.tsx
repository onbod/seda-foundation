import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getArticle, getRelated } from "@/lib/editorial-data";
import { ArticlePage, articleMetadata } from "@/components/editorial/article-page";

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const item = await getArticle("stories", slug);
  if (!item) return { title: "Story not found", robots: { index: false } };
  return articleMetadata(item);
}

export default async function StoryPage({ params }: Params) {
  const { slug } = await params;
  const item = await getArticle("stories", slug);
  if (!item) notFound();
  const related = await getRelated(item);
  return <ArticlePage item={item} related={related} />;
}
