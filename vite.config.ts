// @lovable.dev/vite-tanstack-config already includes the required plugins and aliases.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

// These are the public project URL and publishable (client-safe) key for the
// existing HomeStaff Supabase project. Keep staging deployments independent
// of stale GitHub Actions secrets that may contain REST endpoint URLs.
const supabaseUrl = "https://zmtikcuxuhvtvtcowjla.supabase.co";
const supabasePublishableKey = "sb_publishable_JzRhAwHc9N2PAeWXOlRCbQ_QWMAzAg3";

export default defineConfig({
  tanstackStart: {
    server: { entry: "server" },
  },
  nitro: {
    cloudflare: {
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
