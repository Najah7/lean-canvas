import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

export default defineCloudflareConfig({
  // With cacheComponents, rendering a prerendered page again hangs on Workers, so serve the build output.
  incrementalCache: staticAssetsIncrementalCache,
});
