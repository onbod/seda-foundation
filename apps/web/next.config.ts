import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Lets a verification build run alongside `next dev` without overwriting
  // the dev server's .next folder: NEXT_DIST_DIR=.next-verify next build
  distDir: process.env.NEXT_DIST_DIR || ".next",
  images: {
    // Load images straight from /public (or their own URL) instead of through
    // /_next/image. In a Vercel Services deployment the image optimiser isn't
    // configured for the project, so optimised URLs fail and no image shows.
    // Set to false to turn optimisation back on once that is supported.
    unoptimized: true,
    // Serve modern formats to browsers that accept them; JPEG/PNG otherwise.
    formats: ["image/avif", "image/webp"],
    // Cache optimised variants for 30 days (source photos rarely change).
    minimumCacheTTL: 60 * 60 * 24 * 30,
    remotePatterns: [
      { protocol: "https", hostname: "**" },
      { protocol: "http", hostname: "localhost" },
    ],
  },
  async headers() {
    return [
      {
        // Unhashed photos and logos in /public/images: cache for a week, then
        // revalidate in the background so replaced files still roll out.
        source: "/images/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" },
        ],
      },
      {
        source: "/:dir(videos|assets)/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" },
        ],
      },
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      },
    ];
  },
  async redirects() {
    // Mission, vision and values now live as sections of the About page.
    return [
      { source: "/about/mission", destination: "/about#mission", permanent: true },
      { source: "/about/vision", destination: "/about#vision", permanent: true },
      { source: "/about/values", destination: "/about#values", permanent: true },
      { source: "/where-we-work", destination: "/about", permanent: true },
      // Earlier programme pages now map to SEDA's four focus areas.
      { source: "/our-work/child-protection", destination: "/our-work/social-services", permanent: false },
      { source: "/our-work/faith", destination: "/our-work/social-services", permanent: false },
      { source: "/our-work/empowerment", destination: "/our-work", permanent: false },
    ];
  },
};

export default nextConfig;
