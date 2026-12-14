import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The site is fully static. Cache Components is left off because it requires
  // the Node.js runtime, and the site runs on Cloudflare Workers via OpenNext (DD-09).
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
