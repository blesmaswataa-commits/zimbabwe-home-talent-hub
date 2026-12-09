// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// Never set ssr.external or resolve.external: the Worker has no runtime module resolution, so
// the build fails. Never add compression (compressPublicAssets, vite-plugin-compression):
// hosting already compresses at the edge.
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

const supabaseRuntimeVars = {
  ...(process.env.VITE_SUPABASE_URL
    ? { SUPABASE_URL: process.env.VITE_SUPABASE_URL }
    : {}),
  ...(process.env.VITE_SUPABASE_PUBLISHABLE_KEY
    ? { SUPABASE_PUBLISHABLE_KEY: process.env.VITE_SUPABASE_PUBLISHABLE_KEY }
    : {}),
};

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
  // Ensure staging builds target the existing staging Worker, not an auto-generated name.
  // Keep the runtime Supabase variables in generated Wrangler config so deploys cannot drop them.
  nitro: {
    cloudflare: {
      wrangler: {
        name: "homestaff-staging",
        vars: supabaseRuntimeVars,
      },
    },
  },
});
