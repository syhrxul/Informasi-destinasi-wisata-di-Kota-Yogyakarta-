import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  async rewrites() {
    return [
      {
        source: "/api/v1/:path*",
        destination: "https://destinasi.syhrulimtkhan.my.id/api/v1/:path*",
      },
    ];
  },
};

export default nextConfig;
