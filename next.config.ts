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
  // "Open image in new tab" shows the picture instead of downloading it. Safe here: only our own photos, no SVG.
  // The quality is part of each picture's address: changing it from 75 made browsers drop copies saved with the old setting.
  images: { contentDispositionType: "inline", qualities: [80] },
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
