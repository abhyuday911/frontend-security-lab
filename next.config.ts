import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,

  // Hide the "X-Powered-By: Next.js" header. Telling attackers which framework
  // (and so which known bugs) you run gives them a head start for free.
  poweredByHeader: false,

  // Every security header in this lab is set in one place: proxy.ts.
  // Open that file next. It has a table of which lesson turns which protection off.
};

export default nextConfig;
