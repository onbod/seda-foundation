import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Served under /cms on the shared Vercel domain (see apps/vercel.json).
  basePath: "/cms",
  // A second local server (e.g. the demo) can build into its own folder so it never
  // shares .next with the main dev server: NEXT_DIST_DIR=.next-demo next dev -p 3002
  distDir: process.env.NEXT_DIST_DIR || ".next",
  // Shared workspace package shipped as TypeScript source.
  transpilePackages: ["@dbc/types"],
};

export default nextConfig;
