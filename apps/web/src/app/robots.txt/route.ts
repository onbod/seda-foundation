import { SITE_URL as BASE } from "@/lib/site";

// Served as a route handler rather than app/robots.ts: Next's metadata-route
// loader embeds the absolute file path in generated code, which breaks the
// build when the path contains an apostrophe.
export const dynamic = "force-static";

export function GET() {
  const body = ["User-Agent: *", "Allow: /", "Disallow: /donate/thank-you", "", `Sitemap: ${BASE}/sitemap.xml`, ""].join("\n");
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
