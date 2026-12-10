// @lovable.dev/vite-tanstack-config already includes the required plugins and aliases.
import { env } from "node:process";
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

// Build targets are selected only by the deployment environment. Staging keeps
// safe defaults; the production release workflow supplies its own public values.
const supabaseUrl =
  env["SUPABASE_URL"] ??
  env["VITE_SUPABASE_URL"] ??
  "https://ulcggdlxtrykvldoaong.supabase.co";
const supabasePublishableKey =
  env["SUPABASE_PUBLISHABLE_KEY"] ??
  env["VITE_SUPABASE_PUBLISHABLE_KEY"] ??
  "sb_publishable_cFj0i9XTr7AdtalcuvIlqQ_Y7MwCRGw";
const workerName = env["HOMESTAFF_WORKER_NAME"] ?? "homestaff-staging";
const publicUrl =
  env["HOMESTAFF_PUBLIC_URL"] ??
  (workerName === "homestaff-staging"
    ? "https://homestaff-staging.blesmaswataa.workers.dev"
    : "https://zimbabwe-home-talent-hub.blesmaswataa.workers.dev");

export default defineConfig({
  tanstackStart: {
    server: { entry: "server" },
  },
  nitro: {
    cloudflare: {
      // @ts-expect-error The pinned Nitro Cloudflare preset consumes this extension to generate the deployed Worker manifest; its public type omits the supported key.
      wrangler: {
        name: workerName,
        vars: {
          SUPABASE_URL: supabaseUrl,
          SUPABASE_PUBLISHABLE_KEY: supabasePublishableKey,
          HOMESTAFF_PUBLIC_URL: publicUrl,
        },
      },
    },
  },
});
