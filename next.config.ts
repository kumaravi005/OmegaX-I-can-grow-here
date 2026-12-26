import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  webpack: (config, { dev }) => {
    if (dev) {
      // Prevents stale __webpack_modules__[moduleId] HMR corruption in Next.js 16 WASM + OneDrive.
      config.cache = false;
    }
    return config;
  },
};

export default nextConfig;
