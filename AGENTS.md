# AGENTS.md

## Product

This repository is Seungpyo Suh's Korean portfolio at `https://sspzoa.io`. Notion supplies the content. The user asked for the portfolio to be rebuilt as a scroll-driven story set in Toss's Moneygraphy typeface and Tossface emoji, replacing the earlier restrained reading column. Keep that direction: a full-viewport hero that hands over to the content as it scrolls away, numbered chapters that reveal, pin, and stack with the scroll, bold display type, rounded cards, generous whitespace, a responsive layout, and system light/dark themes. Motion supports the content and never hides it. Do not add a top bar or navigation header. The user removed the separate home page, so `/` is the portfolio itself and `/portfolio` is gone without a redirect. They also removed the footer's back-to-top link; the footer shows only the copyright line and the one-line Toss font credit.

Implement actual product requirements. Do not add unused state libraries, endpoints, wrappers, or architectural layers. Preserve unrelated working-tree changes. Keep README as the short profile, portfolio link, and Moneygraphy notice. Do not add code comments unless requested.

## Runtime and commands

Use Bun for package management and scripts. The application uses SolidStart 2, Solid Router, SolidJS, Vite 8, Nitro 3, Elysia, Eden, UnoCSS Wind3, Zod, markdown-it, Satori, and resvg. Node.js 24 is the production runtime. Pin direct dependency versions exactly and keep UnoCSS packages on the same version. Commit `package.json` and `bun.lock` together.

| Command | Purpose |
| --- | --- |
| `bun install --frozen-lockfile` | Install the recorded dependency versions |
| `bun run dev` | Start Vite at `http://127.0.0.1:3000` |
| `bun run lint` | Check Biome formatting and lint rules |
| `bun run lint:fix` | Apply Biome fixes; review the diff afterward |
| `bun run typecheck` | Check TypeScript without emitting files |
| `bun run build` | Build the Node production output |
| `bun run check` | Run lint, type checking, and the production build |
| `bun run start` | Serve `.output/server/index.mjs`, loading `.env.local` when present |
| `bun run preview` | Preview the build through Vite |
| `NITRO_PRESET=vercel bun run build` | Produce Vercel deployment output |
| `bun outdated` | Inspect dependency updates |

The user removed automated tests and their tooling. Do not reintroduce them without a request. Application and build changes require `bun run check` plus relevant runtime verification. Documentation-only changes require content and diff review. Building deployment output is not proof of a successful deployment.

## Layout and boundaries

Keep the official create-solid basic layout and the built-in `~` alias. Do not add `features`, `shared`, or another top-level server layer.

| Location | Responsibility |
| --- | --- |
| `src/app.tsx` | Router, metadata provider, error boundary, root Suspense, stylesheet imports |
| `src/entry-client.tsx` | Solid hydration |
| `src/entry-server.tsx` | HTML document, viewport, theme color, icons, assets, async SSR |
| `src/routes` | Page routes, thin API adapters, metadata routes, dynamic OG, 404 |
| `src/components` | Typed presentation and section composition |
| `src/app.css` | Reset, document defaults, Moneygraphy font faces, focus, motion, print styles |
| `src/tossface.css` | Tossface font faces for the official CDN files |
| `src/tokens.css` | Design tokens |
| `uno.config.ts` | Wind3 utilities, token mapping, shortcuts, scroll-story variants and animations, content extraction |
| `vite.config.ts` | Official SolidStart, UnoCSS, and Nitro plugin configuration |
| `src/lib/portfolio` | Domain schemas, inferred types, result types, Solid Router query |
| `src/lib/server/api` | Elysia app and direct server Eden client |
| `src/lib/api-client.ts` | Typed HTTP Eden client factory |
| `src/lib/server/notion` | Notion HTTP transport, pagination, raw schemas, property readers, errors |
| `src/lib/server/portfolio` | Source configuration, page schemas, mapping, repository, section loading |
| `src/lib/server/markdown.ts` | Server-only CommonMark rendering and link safety |
| `src/lib/server/portfolio/render-portfolio.ts` | Convert validated portfolio Markdown into typed presentation HTML |
| `src/lib/server/og-image.ts` | In-memory dynamic social image generation |
| `src/lib/server/env.ts` | Lazy credential validation |
| `src/lib/server/security-headers.ts`, `src/middleware.ts` | Response security and dynamic cache policy |
| `src/lib/profile.ts`, `src/lib/seo.ts` | Public profile, canonical URLs, metadata, safe JSON-LD |
| `assets` | Licensed OG fonts |
| `public` | Directly served `favicon.ico`, `favicon.svg`, and `apple-touch-icon.png` |

Use descriptive kebab-case filenames, English identifiers, explicit imports, and named exports except framework entry points. Avoid barrels mixing client and server code. Keep credentials, authenticated clients, repositories, loaders, and API instances behind `import "server-only"`. Browser code imports API types with `import type`, never the server instance. Generic Notion utilities must not import portfolio mapping or UI. Domain schemas have no UI or server imports. Components receive typed data.

## Rendering and API

The portfolio route (`/`) preloads `getPortfolio`, reads it with `createAsync`, and renders static metadata and safely serialized JSON-LD. Its `"use server"` query calls `serverApi.portfolio.get()` and then `renderPortfolio` to prepare HTML for presentation. The direct Eden client uses `treaty(apiApp)`; SSR must not make an HTTP request to itself. Elysia owns the portfolio endpoint and calls `loadPortfolio`. The Router root renders the canonical link outside the Suspense boundary, because `@solidjs/meta` does not de-duplicate `link` tags when the boundary re-runs; the Moneygraphy Pixel preload sits beside it for the same reason.

Keep `apiApp` prefixed with `/api`, chain its routes, and export `ApiApp = typeof apiApp` for inference. SolidStart route adapters pass `event.request` to `apiApp.fetch`. `/api` returns the static public profile; `/api/health` reports application availability. Neither requires Notion credentials. Check Eden's `error` before consuming `data`. Use `createApiClient(origin, options)` only for HTTP consumers. Keep `parseDate: false` on both Eden clients so date-shaped Notion text stays a string.

Load all portfolio sections concurrently and resolve them before returning. Convert section failures to safe messages and retain successful sections. Omit empty sections. Keep `createHandler` in `mode: "async"`; initial HTML must contain successful sections and collapsed descriptions. Use one root Suspense boundary, without section streaming or client requests to reveal existing descriptions.

Keep Router `explicitLinks` so normal anchors retain browser focus behavior. Use reactive prop reads, `For`, `Show`, and memos where needed. Do not destructure reactive props or snapshot derived state. Native Solid signals/stores are sufficient when client state is needed. Never share mutable user data or a QueryClient across server requests.

The portfolio reading order is introduction, projects, careers, skills, awards, experiences, education, certificates, and activities. Lead with built products and professional work before supporting credentials.

Reusable cover artwork lives in `tools/thumbnails`. Read its README and capture guide before creating covers. The renderer and 21 final presets preserve the 1600 × 900 v5 compositions with their real source captures and logos. Keep generated output out of Git, record source versions and demo limitations, and do not copy the portfolio's yellow accent into cover decorations.

Awards read their images from the Notion `photos` files property and render them at their original aspect ratio. Award titles open the same `DetailDialog` used by projects instead of navigating to Notion. Preserve their original record-link appearance: the ↗ indicator, diagonal hover/focus movement, and transparent underline that becomes the accent color on hover. Keep every photo in property order; an award without photos remains a plain title. Both modal types share their header, close button, backdrop handling, native commands, keyboard behavior, and scroll containment. Award page bodies are not a second image source.

Main projects stay visible as feature cards: the 16:9 Notion page cover framed by a `--line` hairline, with the icon, period, team size, Moneygraphy title, and short description beside it from `lg` and below it on narrower screens. Where the viewport is tall enough they pin and stack as the page scrolls. Side projects and the other certificates sit in initially closed native `details`; side projects form a cover-and-caption grid with three columns from `lg`, two from `sm`, and one below it. A project without a cover shows its name on the tile. Each card's title is a button stretched over the whole card that opens a native modal `dialog` holding the icon, title, cover, short description, tags, and full description, all server-rendered and closed initially. The open and close buttons use `command`/`commandfor` so the modal works before hydration; the `showModal()`/`close()` handlers act only where commands are unsupported, so the two paths never run together. `closedby="any"` and a backdrop `pointerdown` handler (which prevents default so focus returns to the card) dismiss it, and `html:has(dialog:modal)` locks page scroll. Long tags truncate to one line. Preserve keyboard operation and existing DOM content: a focused card rises above the cards stacked over it, and a focused hero link brings the pinned hero back in front of the content. Career, experience, and education entries sit on a timeline; their logos remain visible, and projects show their Notion page icons when set. Notion and the server mappers keep their newest-first order; `TimelineEntries` sorts each list chronologically for display (start date, then end date, ongoing entries last), so the oldest entry is at the top and the present is at the bottom. The spine is drawn per entry, as a `--line` connector from each logo tile down to the next one, so it ends at the newest entry's tile and a single entry has none. Each connector fills with `--accent` from top to bottom, from its own tile toward the newer one, so the growth points at the present. The fill's tip follows the middle of the viewport: the connector's view timeline has a 50% end inset, which moves its trigger edge to the viewport's center, and runs linearly over `entry-crossing 0%` to `entry-crossing 100%`, from its top edge to its bottom edge crossing that line. A connector therefore finishes exactly as the next tile reaches the center, the last one as the newest entry's tile does, for any list length and segment height. The user removed the `--accent` ring on ongoing entries' tiles; do not add it back without a request. One fill spanning a whole list was ruled out because on a long list it would finish off screen. Skills are grouped into category cards; only main skills display icons, and main skills come first within each category. Display logos and icons in their original colors on white tiles in both themes, so dark marks stay visible. Entry icons hang beside the title so titles and descriptions share one text edge; an entry without an icon shows a monogram tile of its first character. Ongoing periods carry a small `--accent` dot beside the date.

## Notion and errors

Keep `NOTION_TOKEN` in ignored `.env.local` locally and deployment environment variables in production. Validate lazily so static routes work without credentials. Never expose tokens, raw authenticated request objects, or Notion response bodies in browser bundles, HTML, serialized state, logs, or user-facing errors.

Preserve Notion API version `2025-09-03`, uncached requests, and a 15-second attempt timeout covering response-body consumption. Limit retryable failures to three attempts. Use 1-second and 2-second fallback delays and honor valid `Retry-After` seconds when longer, up to 5 seconds; a longer `Retry-After` ends the retries so the section fails safely instead of holding the page. Pagination must finish completely and fail safely for missing/repeated cursors or invalid responses.

Preserve source IDs, property names, and sorting in `sources.ts`. Validate raw pages before mapping and domain entities afterward. Keep `Certificate`, `certificateSchema`, `fetchEducation`, and source key `educations`. Careers and experiences share `roleSchema`. Page icons that are not files map to `null` instead of failing the section. Awards, certificates, and education remain distinct. Ongoing labels are opt-in for career, experience, and education; projects and single-day records retain their intended date labels.

Log safe structured diagnostics: section, recognized error kind, HTTP status and retryability where available, and a bounded cause category. Never log arbitrary error messages, causes, stacks, or payloads that may contain credentials/content. User-facing messages remain separate from diagnostics.

## Content, styling, and metadata

Keep `/api/portfolio` domain fields as Markdown. Convert Markdown only in the server query presentation step; components accept branded `RenderedHtml` through `RenderedPortfolioData` and never import the parser. The brand documents trusted renderer provenance; it is not a sanitizer. Never cast untrusted strings to `RenderedHtml`. Keep markdown-it and its dependencies out of client bundles.

Markdown is synchronous CommonMark with raw HTML disabled and Unicode bullet normalization. Allow only HTTP, HTTPS, and mailto links; blocked links retain their formatted labels. Allowed links use `target="_blank"` and `rel="noopener noreferrer"`. Render unmanaged images as alt text and CMS headings as paragraphs. Only trusted renderer output and safely escaped static JSON-LD may enter `innerHTML`.

Use the standard `UnoCSS()` Vite plugin before SolidStart, with `virtual:uno.css` imported in `src/app.tsx`. Use the same default mode in development and production. Do not replace dependency-internal hooks, patch node_modules, introduce experimental extraction modes, or restore PostCSS as a workaround. Review official release notes and installed APIs before changing framework configuration; verify both generated CSS and the page.

Keep document styles in `src/app.css`, tokens in `src/tokens.css`, and component styles in statically extractable JSX utilities. Dynamic classes need complete literal alternatives. The compact layout uses the `max-sm:` variant, whose breakpoint is 40rem. Wide screens use `lg:` (64rem): a chapter puts its sticky heading (number chip above the title) in a 17rem rail beside its content, while 프로젝트 passes `layout="wide"` to `Section` so the heading sits above full-width cards. The chapter marker is the number chip alone: the user found an emoji beside the number awkward, so do not add one back without a request. The first paragraph of 소개 is the statement, set in `font-display text-statement`. Body text is Wanted Sans: the 1.0.3 variable stylesheet, split by Unicode range, is linked from the document head from jsdelivr, with weight 400 for text and 600 (`font-semibold`) for entry titles and emphasis. Moneygraphy Rounded (`font-display`) sets the hero name, chapter titles, feature project and dialog titles, the statement, and status page titles. Moneygraphy Pixel (`font-pixel`) is a sparing accent for chapter numbers, dates, counts, skill categories, and the hero byline. Both faces have a single weight, so pair them with `font-normal`. Body text uses `--tracking-body`. Shortcuts are for substantial repetition; instance spacing remains on the element. Font-size utilities inherit line height unless intentionally overridden.

Moneygraphy loads from Toss's own host at the user's request, not from this repository: `Moneygraphy-Rounded-1.1.woff2` and `Moneygraphy-Pixel_1.1.woff2` under `https://static.toss.im/assets/homepage/moneygraphy-font/font/`, the files the official page `https://toss.im/moneygraphy-font` serves. Its license allows free use but forbids modifying or redistributing the typeface, so never bundle, re-host, subset, or convert the files, and keep the notice in README. `src/app.css` declares both faces with `font-display: swap`. The document head preconnects to the host and preloads Rounded for every page, and the Router root preloads Pixel only for the portfolio, the one page whose first viewport uses it. Font requests are CORS requests, so the preconnect and both preloads carry `crossorigin`; the host answers them with `Access-Control-Allow-Origin: *`. `font-src` in the Content-Security-Policy lists the host. Caching is the host's own (`max-age=86400`); no route rule covers the fonts.

Tossface loads from the official jsdelivr files, pinned to v1.6.1. `src/tossface.css` declares the twelve subsets itself instead of linking `dist/tossface.css`, because that stylesheet writes emoji sequences as `unicode-range` values, which is invalid and makes browsers download an extra subset for any emoji; keep the copyright header. `--font-body` ends with Tossface after the text fonts, the named local fallbacks, and `sans-serif`, so it renders emoji in Notion content without taking the digits and symbols its ranges also cover. Do not put `system-ui` or `-apple-system` ahead of it, because Safari resolves emoji from the system cascade first. Decorative emoji use `font-emoji` with `aria-hidden`, come from the subset the page already loads (currently `09`), and are never recolored or redrawn. The `↗` indicator uses `font-text` so a missing glyph cannot fall through to the emoji font. The footer credit is the attribution the Tossface guideline asks for.

Colors are White `#ffffff`, Black `#000000`, and deep yellow `#f5b300`. `--accent` is that yellow for graphics such as the hero flood, the progress bar, chapter number chips, the timeline fill, the ongoing-period dot, and the favicon; text on it uses `--on-accent`. Links are ink text with a 2px `--accent` underline that turns to the text color on hover; yellow on white is only 1.9:1, so the underline is decoration and the focus ring uses `--accent-text`, a dark gold in the light theme and the yellow itself in the dark theme. The neutral grays and selection shades are derived from them. Buttons are pills: `button-primary` is an ink block with canvas text that turns yellow with `--on-accent` text on hover, and `button-secondary` is a `--surface` block that turns ink. Chapters are separated by whitespace, cards sit on `--surface`, and rows inside a list are separated by `--line` hairlines.

The user removed the skip-to-content link; do not reintroduce it without a request. Preserve visible focus, semantic headings, accessible disclosures, reduced motion, print styles, and layouts without horizontal overflow. Scroll motion is CSS only: scroll-driven animations of `transform` and `opacity`, declared in `uno.config.ts` and applied through the `story:` variant, which requires screen media, no reduced-motion preference, and `animation-timeline` support. Without those the page is the same content in a static layout, so nothing may depend on an animation to become visible, and no script or animation library is involved. `pin:` adds a minimum viewport height for the pinned hero, and `stack:` adds the sizes at which a stacked project card still fits the viewport; revisit those sizes when a card's content grows. View timelines set their inset to zero because the document's `scroll-padding-top` would otherwise shift them. The hero stays pinned for 150svh while the scroll cue's accent disc scales up to cover it and the content sheet slides over; entries, cards, and chapter headings rise in on their own view timelines, each timeline connector scales up on its own view timeline, the progress bar scales with the scroll, and animations that run on load are finite. Keep the charcoal browser theme color. Nitro route rules apply the static security headers to every response, with `/_build/assets/**` repeating them for the Vercel preset; middleware also sets them on dynamic responses. The Content-Security-Policy is set only by the middleware, because it carries a per-request nonce that `entry-server.tsx` passes to SolidStart; never add it to a route rule, which would overwrite the nonce. Keep `script-src` on the nonce with `'strict-dynamic'` and without `'unsafe-inline'` or `'unsafe-eval'`.

HTML and API responses use `Cache-Control: no-store`, set on both `headers` and `errHeaders` so error responses keep it. `/opengraph-image`, `/robots.txt`, and `/sitemap.xml` have static inputs and, in production builds, may be cached for an hour by browsers and a day by the CDN; the middleware grants this only after the route returns a successful `Response`, so their error responses stay `no-store`, and the dev server serves them `no-store` as well. A missing path under `/_build/assets/**` is a known exception: Nitro applies its immutable asset rule after the middleware.

Canonical URLs use `https://sspzoa.io`. Metadata, robots, sitemap, and JSON-LD use static configuration without Notion. `/opengraph-image` renders a 1200×630 PNG on demand. Satori accepts plain element objects and bundled font buffers, emitting SVG paths; resvg renders the SVG asynchronously without system fonts. Use Nitro's `traceDeps: ["satori", "harfbuzzjs*"]` to package its Node/WASM dependencies without rebundling them. Keep generation offline and in memory: no temporary fonts, process cleanup hooks, or build-time PNG. Preserve bundled font licenses and glyph coverage when changing copy.

The site has no logo mark; the name set in Moneygraphy Rounded is its identity, and the user moved away from a mark on purpose, so do not add one back without a request. The portfolio opens with the centered `ProfileHeader`: the name as the only title with four Tossface stickers around it, a byline joining the English name and role with a middot, the introduction, and the links as pill buttons. The favicons are a plain `--accent` disc: `public/favicon.svg` is the source, and `public/favicon.ico` (32 px) and `public/apple-touch-icon.png` are rendered from it together, the touch icon on an opaque white canvas because iOS fills transparency with black. The OG image centers the English name and role on a white canvas, without a mark.

## Verification and delivery

Inspect the diff and preserve earlier accepted UI changes. For styles or rendering, check desktop/mobile, light/dark, reduced motion, keyboard disclosures, initial HTML, and styles without JavaScript. For scroll motion, also check WebKit, short and landscape viewports, keyboard focus on pinned and stacked elements, and which font files the page requests. For UnoCSS configuration, also verify a newly introduced utility through HMR and the production CSS output.

For API/content changes, check status codes, safe partial failures, retries with injected responses, pagination, and Eden behavior as relevant. Use local fixtures or temporary verification scripts rather than live Notion for failure cases. Do not add permanent test tooling without authorization.

For OG changes, inspect the actual PNG, dimensions, offline operation, and concurrent requests. Check that client assets contain no server credentials or server-only libraries. Verify Vercel output when changing build/deployment configuration. Report only checks actually performed and distinguish local verification from deployment. Do not push unless requested.
