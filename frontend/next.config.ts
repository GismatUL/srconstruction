import type { NextConfig } from "next";

/**
 * GITHUB_PAGES=true builds a static export for https://<user>.github.io/<repo>/:
 * no server, so next/image is unoptimized and /api routes (files named *.api.ts) are left out.
 */
const isPages = process.env.GITHUB_PAGES === "true";
const basePath = isPages ? (process.env.PAGES_BASE_PATH ?? "/srconstruction") : "";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: isPages ? "export" : undefined,
  basePath,
  trailingSlash: isPages,
  pageExtensions: isPages ? ["tsx", "ts"] : ["tsx", "ts", "api.ts"],
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
    NEXT_PUBLIC_STATIC_EXPORT: isPages ? "true" : "",
  },
  images: {
    unoptimized: isPages,
    formats: ["image/avif", "image/webp"],
    // Facades and plans are served from the SR media server (see src/lib/media.ts)
    remotePatterns: [{ protocol: "https", hostname: "srdevelopment.az" }, { protocol: "https", hostname: "srconstruction.az" }],
  },
};

export default nextConfig;
