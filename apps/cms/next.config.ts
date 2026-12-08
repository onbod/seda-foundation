import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Shared workspace package shipped as TypeScript source.
  transpilePackages: ["@dbc/types"],
};

export default nextConfig;
