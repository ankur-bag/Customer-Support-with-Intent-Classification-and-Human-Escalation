import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Serve the static Waybill landing page at "/" without changing the URL.
  async rewrites() {
    return {
      beforeFiles: [{ source: "/", destination: "/waybill.html" }],
      afterFiles: [],
      fallback: [],
    };
  },
};

export default nextConfig;
