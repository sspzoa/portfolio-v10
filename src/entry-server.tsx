import { createHandler, StartServer } from "@solidjs/start/server";
import { getRequestEvent } from "solid-js/web";
import { fontFiles } from "~/lib/server/fonts";

const fontFaces = [
  `@font-face{font-family:"Hahmlet Site";src:url(${fontFiles.voice})format("woff2");font-weight:600;font-display:swap}`,
  `@font-face{font-family:"Wanted Sans Site";src:url(${fontFiles.text})format("woff2");font-weight:400 700;font-display:swap}`,
].join("");
const speculationRules = JSON.stringify({
  prefetch: [{ where: { or: [{ href_matches: "/" }, { href_matches: "/work/*" }] }, eagerness: "moderate" }],
});

export default createHandler(
  () => (
    <StartServer
      document={(props) => (
        <html lang="ko">
          <head>
            <meta charset="utf-8" />
            <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
            <meta name="color-scheme" content="light dark" />
            <meta name="theme-color" media="(prefers-color-scheme: light)" content="#ffffff" />
            <meta name="theme-color" media="(prefers-color-scheme: dark)" content="#0c0c0d" />
            <link rel="icon" href="/favicon.ico" sizes="32x32" />
            <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
            <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
            <link rel="preload" href={fontFiles.voice} as="font" type="font/woff2" crossorigin="anonymous" />
            <link rel="preload" href={fontFiles.text} as="font" type="font/woff2" crossorigin="anonymous" />
            <style innerHTML={fontFaces} />
            {props.assets}
          </head>
          <body>
            <div id="app">{props.children}</div>
            {props.scripts}
            <script type="speculationrules" nonce={getRequestEvent()?.locals.nonce} innerHTML={speculationRules} />
          </body>
        </html>
      )}
    />
  ),
  (event) => ({ mode: "async", nonce: event.locals.nonce }),
);
