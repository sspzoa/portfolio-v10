import { solidStart } from "@solidjs/start/config";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";
import { securityHeaders } from "./src/lib/server/security-headers.ts";

const immutable = { headers: { ...securityHeaders, "Cache-Control": "public, max-age=31536000, immutable" } };

export default defineConfig({
  plugins: [solidStart({ middleware: "./src/middleware.ts", devOverlay: false }), nitro()],
  nitro: {
    compatibilityDate: "2026-10-05",
    traceDeps: ["satori", "harfbuzzjs*"],
    routeRules: {
      "/social.png": { redirect: "/opengraph-image.png" },
      "/**": { headers: securityHeaders },
      "/_build/assets/**": { headers: securityHeaders },
      "/fonts/**": immutable,
      "/media/**": immutable,
    },
  },
  server: { port: 3000, strictPort: true },
});
