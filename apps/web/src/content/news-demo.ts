import type { EditorialItem } from "@/lib/editorial";

/**
 * DEMO ONLY: sample articles for previewing the homepage News & Updates layout
 * while no news is published. Shown only in development (never in a production
 * build) and only when the CMS returns no news. Every item is labelled "Demo".
 */
export const SHOW_NEWS_DEMO = process.env.NODE_ENV === "development";

const SUMMARY =
  "Sample text for previewing the layout. Published articles from the CMS replace this automatically.";

const BODY = `<p><strong>This is a demo article.</strong> It exists only on your local development site so you can preview the News pages before real articles are published in the CMS.</p>
<p>Real articles are written in the CMS under News. Their headline, summary, photo, category and full text appear here automatically once an article is published.</p>
<h2>How articles appear</h2>
<p>Mark an article as Featured in the CMS to place it in the carousel on the homepage and the News page. Other published articles are listed by date, newest first.</p>
<p>Visitors can like an article and leave a comment. Comments are reviewed in the CMS under Comments and appear on the article only after approval.</p>`;

function demo(
  n: number,
  title: string,
  category: string,
  categorySlug: string,
  image: string,
  alt: string,
  publishedAt: string,
  isFeatured: boolean,
): EditorialItem {
  return {
    id: `demo-${n}`,
    slug: `demo-${n}`,
    kind: "news",
    title: `Demo: ${title}`,
    summary: SUMMARY,
    body: BODY,
    featuredImageUrl: image,
    featuredImageAlt: alt,
    categoryName: category,
    categorySlug,
    isFeatured,
    publishedAt,
    placeholder: true,
  } as unknown as EditorialItem;
}

export const DEMO_NEWS: EditorialItem[] = [
  demo(1, "Agriculture headline appears here", "Agriculture", "agriculture", "/images/hero/farming-community.jpg", "Women tending leafy crops in a green field", "2026-12-08T09:00:00Z", true),
  demo(2, "Energy headline appears here", "Energy", "energy", "/images/focus-areas/energy.jpg", "Solar panels installed beside homes in a village", "2026-12-05T09:00:00Z", true),
  demo(3, "Social Services headline appears here", "Social Services", "social-services", "/images/development/women-empowerment.jpg", "Women and children seated together at a community gathering", "2026-12-02T09:00:00Z", true),
  demo(4, "Education headline appears here", "Education", "education", "/images/focus-areas/education.jpg", "A teacher helping learners with their work in a classroom", "2026-11-28T09:00:00Z", false),
  demo(5, "Community update headline appears here", "News", "news", "/images/partnerships/stakeholder-meeting.jpg", "Community members meeting with facilitators under the trees", "2026-11-24T09:00:00Z", false),
];

/** Demo photo galleries (local preview only), so the article gallery can be seen. */
const g = (n: number, url: string, alt: string) => ({ id: `demo-photo-${n}`, url, alt, caption: null, width: null, height: null });
const DEMO_GALLERIES: Record<string, ReturnType<typeof g>[]> = {
  "demo-1": [
    g(1, "/images/focus-areas/agriculture.jpg", "Demo gallery photo 1"),
    g(2, "/images/hero/community-life.jpg", "Demo gallery photo 2"),
    g(3, "/images/partnerships/workshop.jpg", "Demo gallery photo 3"),
    g(4, "/images/development/entrepreneurship.jpg", "Demo gallery photo 4"),
    g(5, "/images/development/environment.jpg", "Demo gallery photo 5"),
    g(6, "/images/hero/africa-landscape.jpg", "Demo gallery photo 6"),
  ],
  "demo-2": [
    g(7, "/images/development/infrastructure.jpg", "Demo gallery photo 7"),
    g(8, "/images/development/youth-training.jpg", "Demo gallery photo 8"),
    g(9, "/images/development/water-sanitation.jpg", "Demo gallery photo 9"),
  ],
};

/** A demo article with previous/next links, for the local article page. */
export function getDemoArticle(slug: string): EditorialItem | null {
  if (!SHOW_NEWS_DEMO) return null;
  const idx = DEMO_NEWS.findIndex((i) => i.slug === slug);
  if (idx < 0) return null;
  const newer = DEMO_NEWS[idx - 1];
  const older = DEMO_NEWS[idx + 1];
  return {
    ...DEMO_NEWS[idx]!,
    gallery: DEMO_GALLERIES[slug] ?? [],
    newer: newer ? { title: newer.title, slug: newer.slug } : null,
    older: older ? { title: older.title, slug: older.slug } : null,
  } as EditorialItem;
}
