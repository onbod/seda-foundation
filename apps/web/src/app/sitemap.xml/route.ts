import { SITE_URL as BASE } from "@/lib/site";
import { listItems } from "@/lib/editorial-data";
import { hrefFor, type EditorialItem, type EditorialKind } from "@/lib/editorial";
import { STATIC_NEWS } from "@/content/static-news";

// Served as a route handler rather than app/sitemap.ts: Next's metadata-route
// loader embeds the absolute file path in generated code, which breaks the
// build when the path contains an apostrophe.
//
// Rendered per request (cached by CDNs for an hour) so newly published news
// and stories appear without a redeploy. The public API only returns
// published content, so drafts and scheduled items are never listed.
export const dynamic = "force-dynamic";

const ROUTES = [
  "",
  "/about",
  "/our-work",
  "/our-work/agriculture",
  "/our-work/education",
  "/our-work/energy",
  "/our-work/health",
  "/our-work/social-services",
  "/child-sponsorship",
  "/impact",
  "/stories",
  "/news",
  "/gallery",
  "/get-involved",
  "/contact",
  "/donate",
];

const PAGE_SIZE = 50;
const MAX_PAGES = 40;

function priority(path: string): string {
  if (path === "") return "1.0";
  if (path === "/about" || path.startsWith("/our-work")) return "0.9";
  if (path.startsWith("/donate") || path === "/news") return "0.8";
  return "0.7";
}

/** Every published item of one kind; an API failure yields what was fetched so far. */
async function allPublished(kind: EditorialKind): Promise<EditorialItem[]> {
  const out: EditorialItem[] = [];
  for (let page = 1; page <= MAX_PAGES; page++) {
    const res = await listItems(kind, { page, pageSize: PAGE_SIZE });
    out.push(...res.items.filter((i) => !i.placeholder));
    if (res.failed || page >= res.totalPages) break;
  }
  return out;
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function entry(loc: string, lastmod: string, changefreq: string, prio: string) {
  return `  <url>\n    <loc>${esc(loc)}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>${changefreq}</changefreq>\n    <priority>${prio}</priority>\n  </url>`;
}

export async function GET() {
  const now = new Date().toISOString();
  const [cmsNews, stories] = await Promise.all([allPublished("news"), allPublished("stories")]);
  // Until the CMS publishes news, the site shows content/news.json: list those.
  const news = cmsNews.length ? cmsNews : STATIC_NEWS;

  const urls = [
    ...ROUTES.map((path) => entry(`${BASE}${path}`, now, "weekly", priority(path))),
    ...[...news, ...stories].map((item) =>
      entry(
        `${BASE}${hrefFor(item)}`,
        new Date(item.updatedAt || item.publishedAt || now).toISOString(),
        "monthly",
        "0.6",
      ),
    ),
  ].join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
