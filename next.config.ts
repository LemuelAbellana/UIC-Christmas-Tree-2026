import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // `npm run dev` only: lets a phone or iPad on the same Wi-Fi open the site.
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*", "172.20.10.*"],
  devIndicators: false, // the round "N" would cover the menu on phones
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
  // Sends our photos as they are, already small. Vercel's free plan limits how many it resizes and serves,
  // and past that limit photos stop loading.
  images: { unoptimized: true },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
