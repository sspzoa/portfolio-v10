import { solidStart } from "@solidjs/start/config";
import { nitro } from "nitro/vite";
import UnoCSS from "unocss/vite";
import { defineConfig } from "vite";
import { securityHeaders } from "./src/lib/server/security-headers.ts";

const fontHeaders = { ...securityHeaders, "Cache-Control": "public, max-age=31536000, immutable" };

export default defineConfig({
  plugins: [UnoCSS(), solidStart({ middleware: "./src/middleware.ts", devOverlay: false }), nitro()],
  nitro: {
    compatibilityDate: "2026-10-05",
    traceDeps: ["satori", "harfbuzzjs*"],
    routeRules: {
      "/**": { headers: securityHeaders },
      "/_build/assets/**": { headers: securityHeaders },
      "/fonts/moneygraphy/Moneygraphy-Rounded-1.1.woff2": { headers: fontHeaders },
      "/fonts/moneygraphy/Moneygraphy-Pixel_1.1.woff2": { headers: fontHeaders },
    },
  },
  server: { port: 3000, strictPort: true },
});
