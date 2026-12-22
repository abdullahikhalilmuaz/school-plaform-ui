import type { NextConfig } from "next";

const privateHeaders = [
  { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  async headers() {
    return [
      { source: "/dashboard", headers: privateHeaders },
      { source: "/dashboard/:path*", headers: privateHeaders },
      { source: "/exam", headers: privateHeaders },
      { source: "/exam/:path*", headers: privateHeaders },
      { source: "/login", headers: privateHeaders },
      { source: "/api/:path*", headers: privateHeaders },
    ];
  },
};

export default nextConfig;
