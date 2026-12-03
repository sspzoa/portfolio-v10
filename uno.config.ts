import { cssIdRE, defineConfig, presetWind3 } from "unocss";

const fillBoth = { "animation-fill-mode": "both" };

function scrollDriven(timeline: string, range: string) {
  return { ...fillBoth, "animation-timeline": timeline, "animation-range": range };
}

const stackSizes = [
  "(max-width: 29.99rem) and (min-height: 30rem)",
  "(min-width: 30rem) and (max-width: 39.99rem) and (min-height: 42rem)",
  "(min-width: 40rem) and (max-width: 63.99rem) and (min-height: 54rem)",
  "(min-width: 64rem) and (min-height: 38rem)",
].join(", ");

const stackRange = [
  "exit-crossing calc(var(--stack-index) / var(--stack-count) * 100%)",
  "exit-crossing calc((var(--stack-index) + 1) / var(--stack-count) * 100%)",
].join(" ");

export default defineConfig({
  content: {
    filesystem: ["./src/**/*.tsx"],
    pipeline: { exclude: [cssIdRE, /node_modules/] },
  },
  presets: [presetWind3()],
  variants: [
    (matcher) => {
      const story = "media-story:supports-timeline:";
      if (matcher.startsWith("story:")) return { matcher: `${story}${matcher.slice(6)}` };
      if (matcher.startsWith("pin:")) return { matcher: `media-pin:${story}${matcher.slice(4)}` };
      if (matcher.startsWith("stack:")) return { matcher: `media-stack:${story}${matcher.slice(6)}` };
      return matcher;
    },
  ],
  shortcuts: {
    "page-column": "mx-auto w-full max-w-page px-6 max-sm:px-5",
    "button-primary": [
      "inline-flex min-h-12 items-center rounded-full bg-ink px-6 font-semibold text-canvas no-underline",
      "[transition:background-color_var(--duration-fast),color_var(--duration-fast)] hover:bg-accent hover:text-on-accent",
    ],
    "button-secondary": [
      "inline-flex min-h-12 items-center rounded-full bg-surface px-6 font-semibold text-ink no-underline",
      "[transition:background-color_var(--duration-fast),color_var(--duration-fast)] hover:bg-ink hover:text-canvas",
    ],
    "entry-title": "break-anywhere break-keep font-semibold text-copy text-ink tracking-[-0.015em]",
    "meta-label": "font-pixel text-caption text-muted",
    reveal: "story:animate-reveal",
    "reveal-card": "story:animate-reveal-card",
    disclosure: [
      "[&[open]>summary::after]:[transform:translateY(2px)_rotate(-135deg)]",
      "motion-safe:[&[open]>:not(summary)]:animate-disclosure-in",
    ],
    "disclosure-summary": [
      "inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full bg-surface px-6 font-semibold text-ink",
      "[transition:background-color_var(--duration-fast),color_var(--duration-fast)] hover:bg-ink hover:text-canvas",
      "[&::-webkit-details-marker]:hidden",
      "after:ml-1 after:block after:size-1.5 after:shrink-0 after:border-current after:border-r after:border-b",
      "after:content-empty after:[transform:translateY(-2px)_rotate(45deg)] after:[transition:transform_var(--duration-fast)]",
    ],
  },
  theme: {
    colors: {
      canvas: "var(--canvas)",
      ink: "var(--ink)",
      secondary: "var(--secondary)",
      muted: "var(--muted)",
      line: "var(--line)",
      surface: "var(--surface)",
      tile: { DEFAULT: "var(--tile)", line: "var(--tile-line)" },
      accent: "var(--accent)",
      "on-accent": "var(--on-accent)",
    },
    fontFamily: {
      display: "var(--font-display)",
      pixel: "var(--font-pixel)",
      emoji: "var(--font-emoji)",
      text: "var(--font-text)",
      mono: "var(--font-code)",
    },
    fontSize: {
      hero: ["var(--text-hero)", "1.05", "-0.02em"],
      chapter: ["var(--text-chapter)", "1.15", "-0.02em"],
      statement: ["var(--text-statement)", "1.5", "-0.02em"],
      title: ["var(--text-title)", "1.3", "-0.02em"],
      heading: ["var(--text-heading)", "1.4", "-0.015em"],
      lead: ["var(--text-lead)", "1.7"],
      copy: ["var(--text-body)", "inherit"],
      caption: ["var(--text-small)", "inherit", "0"],
    },
    spacing: Object.fromEntries([1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 24].map((space) => [space, `var(--space-${space})`])),
    borderRadius: {
      ui: "var(--radius-control)",
      tile: "var(--radius-tile)",
      card: "var(--radius-card)",
      sheet: "var(--radius-sheet)",
    },
    maxWidth: { page: "var(--page-width)" },
    gridTemplateColumn: { rail: "var(--rail-width) minmax(0, 1fr)" },
    breakpoints: { sm: "40rem", lg: "64rem" },
    supports: { timeline: "(animation-timeline: view())" },
    media: {
      story: "screen and (prefers-reduced-motion: no-preference)",
      pin: "(min-height: 34rem)",
      stack: stackSizes,
    },
    animation: {
      keyframes: {
        rise: "{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}",
        pop: "{0%{opacity:0;transform:scale(0.3)}60%{opacity:1;transform:scale(1.15)}100%{opacity:1;transform:none}}",
        "cue-bounce": "{0%,100%{transform:none}50%{transform:translateY(5px)}}",
        "disclosure-in": "{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:none}}",
        "dialog-in": "{from{opacity:0;transform:translateY(8px) scale(0.98)}to{opacity:1;transform:none}}",
        "fade-in": "{from{opacity:0}to{opacity:1}}",
        progress: "{from{transform:scaleX(0)}to{transform:scaleX(1)}}",
        reveal: "{from{opacity:0;transform:translateY(2rem)}to{opacity:1;transform:none}}",
        "reveal-card": "{from{opacity:0;transform:translateY(3rem) scale(0.94)}to{opacity:1;transform:none}}",
        statement: "{from{opacity:0.12;transform:translateY(1.25rem)}to{opacity:1;transform:none}}",
        spine: "{from{transform:scaleY(0)}to{transform:scaleY(1)}}",
        ring: "{from{opacity:0;transform:scale(0.8)}to{opacity:1;transform:none}}",
        "hero-recede": "{to{opacity:0;transform:translateY(-6svh) scale(0.86)}}",
        "hero-drift": "{to{opacity:0;transform:translate(var(--drift-x),var(--drift-y)) scale(1.3)}}",
        "hero-cue": "{to{opacity:0}}",
        "hero-flood":
          "{0%{transform:none}25%{transform:scale(3.08)}50%{transform:scale(9.5)}75%{transform:scale(29.2)}100%{transform:scale(90)}}",
        "stack-recede": "{to{transform:scale(calc(1 - 0.04 * (var(--stack-count) - 1 - var(--stack-index))))}}",
      },
      durations: {
        rise: "var(--duration-slow)",
        pop: "var(--duration-slow)",
        "cue-bounce": "1400ms",
        "disclosure-in": "var(--duration-base)",
        "dialog-in": "var(--duration-base)",
        "fade-in": "var(--duration-base)",
        progress: "1ms",
        reveal: "1ms",
        "reveal-card": "1ms",
        statement: "1ms",
        spine: "1ms",
        ring: "1ms",
        "hero-recede": "1ms",
        "hero-drift": "1ms",
        "hero-cue": "1ms",
        "hero-flood": "1ms",
        "stack-recede": "1ms",
      },
      timingFns: {
        rise: "var(--ease-out)",
        pop: "var(--ease-out)",
        "cue-bounce": "ease-in-out",
        "disclosure-in": "var(--ease-out)",
        "dialog-in": "var(--ease-out)",
        "fade-in": "var(--ease-out)",
        reveal: "var(--ease-out)",
        "reveal-card": "var(--ease-out)",
        spine: "linear",
        ring: "linear",
      },
      counts: { "cue-bounce": 3 },
      properties: {
        rise: fillBoth,
        pop: fillBoth,
        "disclosure-in": fillBoth,
        "dialog-in": fillBoth,
        "fade-in": fillBoth,
        progress: scrollDriven("scroll(root block)", "normal"),
        reveal: scrollDriven("view(block 0px)", "entry 0px entry 13rem"),
        "reveal-card": scrollDriven("view(block 0px)", "entry 0px entry 18rem"),
        statement: scrollDriven("view(block 0px)", "cover 4% cover 34%"),
        spine: scrollDriven("view(block 0px 50%)", "entry-crossing 0% entry-crossing 100%"),
        ring: scrollDriven("--ring", "entry-crossing 0% entry-crossing 100%"),
        "hero-recede": scrollDriven("--hero", "exit-crossing 0% exit-crossing 14%"),
        "hero-drift": scrollDriven("--hero", "exit-crossing 0% exit-crossing 14%"),
        "hero-cue": scrollDriven("--hero", "exit-crossing 0% exit-crossing 3%"),
        "hero-flood": scrollDriven("--hero", "exit-crossing 0% exit-crossing 20%"),
        "stack-recede": scrollDriven("--stack", stackRange),
      },
    },
  },
  rules: [
    [
      /^view-timeline-([a-z]+)(-center)?$/,
      ([, name, center]) => ({
        "view-timeline-name": `--${name}`,
        "view-timeline-axis": "block",
        "view-timeline-inset": center ? "0px 50%" : "0px",
      }),
    ],
  ],
});
