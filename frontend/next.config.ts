import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // AGENTS.md は手で管理する。next dev の自動追記を止める
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default nextConfig;
