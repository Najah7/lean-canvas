import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // AGENTS.md is maintained by hand, so stop next dev from appending to it.
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default nextConfig;
