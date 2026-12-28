import type { NextConfig } from "next";

const apiOrigin = process.env.API_ORIGIN ?? "http://localhost:8080";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // AGENTS.md is maintained by hand, so stop next dev from appending to it.
  agentRules: false,
  experimental: { agentUpgrade: false },
  // The browser calls the API on this origin, so that the session cookie works without CORS.
  rewrites: async () => [{ source: "/api/v1/:path*", destination: `${apiOrigin}/api/v1/:path*` }],
};

export default nextConfig;
