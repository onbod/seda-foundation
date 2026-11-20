import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "https://dreambigforchildren.org";
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/donate/thank-you"],
    },
    sitemap: `${base}/sitemap.xml`,
  };
}
