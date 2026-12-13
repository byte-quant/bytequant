import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  deploymentId: process.env.GITHUB_SHA?.slice(0, 12) ?? "bq-20261213",
  trailingSlash: true,
  images: { unoptimized: true },
  poweredByHeader: false,
  productionBrowserSourceMaps: false,
};

export default nextConfig;
