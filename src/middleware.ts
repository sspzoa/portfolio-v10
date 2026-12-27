import { randomBytes } from "node:crypto";
import { createMiddleware } from "@solidjs/start/middleware";
import { getRequestEvent } from "solid-js/web";
import { contentSecurityPolicy, securityHeaders } from "~/lib/server/security-headers";

const pageCache = "public, max-age=0, s-maxage=60, stale-while-revalidate=604800";
const sharedCache: [RegExp, string][] = [
  [/^\/$/, pageCache],
  [/^\/opengraph-image\.png$/, pageCache],
  [/^\/work\/[^/]+$/, pageCache],
  [/^\/sitemap\.xml$/, "public, max-age=3600, s-maxage=3600, stale-while-revalidate=604800"],
  [/^\/robots\.txt$/, "public, max-age=3600, s-maxage=86400"],
  [/^\/api\/menu$/, "public, max-age=300, s-maxage=1800, stale-while-revalidate=43200"],
];

export default createMiddleware([
  async (event, next) => {
    const nonce = randomBytes(16).toString("base64");
    const locals = getRequestEvent()?.locals;
    if (locals) locals.nonce = nonce;

    const headers = {
      ...securityHeaders,
      "Content-Security-Policy": contentSecurityPolicy(nonce),
      "Cache-Control": "no-store",
    };
    for (const [name, value] of Object.entries(headers)) {
      event.res.headers.set(name, value);
      event.res.errHeaders.set(name, value);
    }

    const response = await next();
    const status = response instanceof Response ? response.status : (event.res.status ?? 200);
    const policy = sharedCache.find(([path]) => path.test(event.url.pathname))?.[1];
    if (import.meta.env.PROD && policy && status === 200 && !locals?.stale) {
      event.res.headers.set("Cache-Control", policy);
    }
    return response;
  },
]);
