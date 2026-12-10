// @lovable.dev/vite-tanstack-config already includes the required plugins and aliases.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

// These are the public project URL and publishable (client-safe) key for the
// isolated staging test Supabase project. Keep staging deployments independent
// of stale GitHub Actions secrets that may contain REST endpoint URLs.
const supabaseUrl = "https://ulcggdlxtrykvldoaong.supabase.co";
const supabasePublishableKey = "sb_publishable_cFj0i9XTr7AdtalcuvIlqQ_Y7MwCRGw";

export default defineConfig({
  tanstackStart: {
    server: { entry: "server" },
  },
  nitro: {
    cloudflare: {
      // @ts-expect-error The pinned Nitro Cloudflare preset consumes this extension to generate the deployed Worker manifest; its public type omits the supported key.
      wrangler: {
        name: "homestaff-staging",
        vars: {
          SUPABASE_URL: supabaseUrl,
          SUPABASE_PUBLISHABLE_KEY: supabasePublishableKey,
        },
      },
    },
  },
});
