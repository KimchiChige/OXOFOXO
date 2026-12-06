import type { NextConfig } from "next";

// На GitHub Pages сайт живёт по адресу /OXOFOXO/, локально (npm run dev) — в корне.
const basePath = process.env.NODE_ENV === "production" ? "/OXOFOXO" : "";

const nextConfig: NextConfig = {
  output: "export",
  images: {
    unoptimized: true,
  },
  basePath,
  trailingSlash: true,
  // Нужно, чтобы withBase() знал префикс и в серверных, и в клиентских компонентах
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
};

export default nextConfig;