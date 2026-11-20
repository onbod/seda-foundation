import type { MetadataRoute } from "next";

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://dreambigforchildren.org";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = [
    "",
    "/about",
    "/about/mission",
    "/about/vision",
    "/about/values",
    "/our-work",
    "/our-work/education",
    "/our-work/child-protection",
    "/our-work/health",
    "/our-work/empowerment",
    "/impact",
    "/where-we-work",
    "/stories",
    "/news",
    "/get-involved",
    "/partners",
    "/contact",
    "/donate",
    "/privacy",
    "/terms",
  ].map((path) => ({
    url: `${BASE}${path}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1 : path.startsWith("/donate") ? 0.9 : 0.7,
  }));
  return staticRoutes;
}
