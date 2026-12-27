# AGENTS.md

## Product

This repository is Seungpyo Suh's Korean portfolio at `https://sspzoa.io`. Notion supplies the content.

The whole site is one Korean sentence. Each clause names a place and an act (`매점에서 계산하고,`), belongs to one product, and becomes one scene as the page scrolls. Korean puts the verb last, so the sentence only closes after every product has been seen: `쓰는 제품을 만듭니다.` Everything below follows from that idea. When a change is proposed, ask first whether it still reads as that sentence.

- **Hero**: the full sentence beside one color strip per product. Pointing at a clause, or focusing it, opens the matching strip. Below 56rem the strips sit under the sentence.
- **Scenes**: 디미페이, 밥.net, and 호랑 are full-bleed scenes; every other project with a clause joins a row of panels.
- **Closing**: the last clause, the introduction, and a second sentence in the same grammar about working with AI agents.
- **Quiet part**: other projects, a timetable of places, awards, and the remaining records.
- **Case pages**: every project has its own address at `/work/[slug]`.

Decisions the user made earlier and that still hold: no top bar or navigation header, no logo mark, no skip-to-content link, no automated tests or test tooling, no separate home page, no code comments unless requested, and no emoji decoration. Do not bring any of these back without a request.

Implement actual product requirements. Do not add unused state libraries, endpoints, wrappers, or architectural layers. Preserve unrelated working-tree changes. Do not push unless requested.

## Writing

- Korean copy is plain and specific. Name the act or the number instead of praising it. Do not use the middle dot in new copy.
- Never state a figure, award, or usage claim that Notion does not record. Aggregates keep their period and scope beside them; 디미페이's totals include the time after Seungpyo stopped developing it, and the page says so.
- Captures come from the original code run with demo data or from public pages, and the footer says so. Do not redraw a product screen.
- Private repositories appear as plain text, not as links that return 404.

## Runtime and commands

SolidStart 2, Solid Router, SolidJS, Vite 8, Nitro 3, Zod, and markdown-it, with plain CSS modules. Bun manages packages and scripts; Node.js 24 is the production runtime. Pin direct dependency versions exactly and commit `package.json` with `bun.lock`.

| Command | Purpose |
| --- | --- |
| `bun run dev` | Vite at `http://127.0.0.1:3000` |
| `bun run check` | Biome, TypeScript, and the production build |
| `bun run lint:fix` | Apply Biome fixes; review the diff afterward |
| `bun run start` | Serve `.output/server/index.mjs`, loading `.env.local` when present |
| `NITRO_PRESET=vercel bun run build` | Produce Vercel deployment output |
| `bun run snapshot` | Save the current Notion content as the bundled fallback (dev server must be running) |
| `bun run fonts` | Rebuild the two font subsets from the snapshot, captions, and source copy |
| `bun run media` | Rebuild optimized captures, award photos, and case-page social images |
| `bun run social` | Rebuild the icons from the snapshot |

After changing Notion text, run `snapshot` and then `fonts`. After adding a capture or an award photo, run `media`. The site stays correct without these steps; they keep the fallback current and the font files complete.

## Layout

| Location | Responsibility |
| --- | --- |
| `src/routes` | Pages, thin API routes, `robots.txt`, `sitemap.xml`, 404 |
| `src/components` | Presentation. Each component owns a `*.module.css` beside it |
| `src/components/scenes` | The sentence's scenes and the three interactive pieces |
| `src/styles/app.css` | Reset, custom properties, document defaults |
| `src/lib/content/schemas.ts` | Domain schemas and types |
| `src/lib/views.ts` | What each page receives |
| `src/lib/server/notion` | Notion transport, pagination, raw schemas, property readers |
| `src/lib/server/content` | Sources and mapping, loading with fallback, `snapshot.json` |
| `src/lib/server/views.ts` | Content to page views; the only place Markdown becomes HTML |
| `src/lib/media` | Generated manifests for images and fonts |
| `public/media`, `public/fonts` | Generated files with content hashes in their names |
| `tools/thumbnails/projects` | Original captures, logos, and their provenance |

Use kebab-case filenames, English identifiers, explicit imports, and named exports except framework entry points. Keep credentials and loaders behind `import "server-only"`. Components receive views, never raw content, and must not import the media or font manifests, which would ship them to the browser.

## Content

Notion data sources are listed in `src/lib/server/content/sources.ts`. Preserve their IDs and property names.

Projects carry the structure of the site:

| Property | Meaning |
| --- | --- |
| `scene`, `sceneOrder` | The clause and its place in the sentence. An empty `scene` puts the project in the list instead |
| `intro` | Two or three sentences for the scene |
| `color` | A color taken from the product's own interface. 밥상 is black because it is used without looking |
| `facts` | One `라벨 \| 값` per line; the `기준` line becomes the note about period and scope |
| `problem`, `work`, `outcome` | The three chapters of the case page |
| `stack`, `role`, `teamSize`, `links` | Case-page details. A link label ending in `(비공개)` renders as text |
| `slug` | The address, and the name of the capture folder |

`Awards.project` relates each award to the project that won it. `Practices` holds the second sentence. Activities with the role `수상` repeat the awards and are not shown. A project without an end date is ongoing.

Production reads Notion live. Add new properties first, deploy and verify the new reader, then remove obsolete properties.

Load every section concurrently. A row that fails validation is skipped with a log; a section that fails keeps its last good value, or the bundled snapshot. The page therefore never shows an error for missing content. Notion gets four seconds in total before the page is served from what is already known. Log only the section, error kind, status, and cause category; never messages, payloads, or tokens.

The Notion transport keeps API version `2025-09-03`, a 15-second attempt timeout that covers the response body, at most three attempts, and a five-second limit on `Retry-After`.

## Rendering and caching

Pages preload a query, read it with `createAsync`, and render with `mode: "async"`, so the HTML is complete without JavaScript. The router uses `explicitLinks`: every navigation is a real page load, joined by a cross-document view transition. `captureTransition` gives a capture the same transition name on both pages, so it travels from the scene to the case page. Speculation rules prefetch those pages on hover.

Successful pages are cached by the CDN for a minute and served stale for a week while they refresh. This is safe because the HTML contains no signed Notion URLs. A page built from stale content sets `locals.stale` and is sent with `no-store`, as are errors and everything in development. The Content-Security-Policy nonce is generated per render and cached together with its page; no visitor input is ever rendered, which is what makes sharing it acceptable. Keep `script-src` on the nonce with `'strict-dynamic'`.

Allow only HTTP, HTTPS, and mailto links in Markdown. `RenderedHtml` marks output of the trusted renderer; never cast other strings to it.

## Design

**Type has roles.** Hahmlet at weight 600 (`--voice`) sets the sentence and nothing else, so anything in it is read as part of the sentence. Wanted Sans (`--text`) sets everything that is a fact. Do not use Hahmlet for section titles, names, or numbers.

**Color belongs to products.** The page itself is black, white, and grays that follow the system theme. Every other color comes from a project's `color`, and `colorPair` picks black or white text for it. Do not introduce a site accent color. `--dusk` is 밥.net's background, darkened until white text passes 4.5:1.

**Captures are large and real.** They stand on their product's color. No cards, pills, badges, icons, or decorative gradients.

**Motion explains.** The strips open, captures settle into place, bars extend along time, and payments fill in with the scroll. Strips move with `clip-path` and `translate` only, because animating their width counts as layout shift. The opening runs once and stops within five seconds. Scrolling and hovering do not interrupt it: the page scrolls freely while it plays, and the strip being pointed at opens when it ends. Focusing a clause stops it. Nothing depends on motion to become visible, and `prefers-reduced-motion` shows the final state.

The interactive pieces are arguments, not ornaments:

- `PaymentField` draws exactly one dot per payment, reading both counts from `facts`. If the facts are missing, it is not rendered. Keep the count exact.
- `LiveMenu` shows today's menu from 밥.net's public API and falls back to the capture.
- `SpokenTable` reads dish positions with the sentence the real app used.

`/api/menu` must stay gentle: 밥.net's server bans clients that send bursts or collect 404s. It asks one day at a time per cafeteria, stops at the first menu or error, looks at most three days ahead, and keeps the result for half an hour. Never crawl that API from a script, and use a recorded response when testing.

Fonts are OFL subsets of exactly the characters the site uses, 10 KB and about 120 KB. When content contains a character outside them, the server adds the full stylesheets to that page. `tools/fonts/menu-glyphs.txt` lists characters common in menus.

## Media

Captures live in `tools/thumbnails/projects/<slug>/screens` with a `source.json` that records where they came from. The device type is inferred from the aspect ratio. Every capture needs an entry in `tools/media/captions.json`, which serves as both alternative text and caption; the order of its entries is the order on the site, and the first one becomes the thumbnail.

Award photos come from Notion. The venture-startup certificate shows a date of birth, so `tools/media/build.mjs` covers that line. Check new certificates for personal details before publishing them.

The composite covers from `tools/thumbnails` are uploaded to Notion as page covers and serve as the case pages' social images. `/opengraph-image.png` renders the home image and missing case covers with Satori and Resvg. The hero and social images share `src/lib/symbols.ts`. `bun run fonts` also builds server-only WOFF files in `assets/fonts`.

## Verification

Run `bun run check`, then look at the result. For visual changes, check 320 to 2560 px, both themes, reduced motion, keyboard focus, print, and WebKit as well as Chromium. Confirm that layout shift stays at zero and that the HTML is complete without JavaScript. For content changes, simulate Notion failures with a local fetch replacement instead of breaking the live workspace. Report only checks that were actually performed, and keep local verification distinct from deployment.
