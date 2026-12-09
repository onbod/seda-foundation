import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Served under /cms on the shared Vercel domain (see apps/vercel.json).
  basePath: "/cms",
  // Shared workspace package shipped as TypeScript source.
  transpilePackages: ["@dbc/types"],
};

export default nextConfig;
