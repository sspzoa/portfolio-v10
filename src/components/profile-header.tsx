import { For } from "solid-js";
import { profile } from "~/lib/profile";

const stickers = [
  {
    emoji: "🧩",
    position: "top-[-18%] left-[-15%] text-[0.38em] [--drift-x:-9vw] [--drift-y:-8svh] [rotate:-14deg]",
    delay: "motion-safe:animate-delay-300",
  },
  {
    emoji: "🪄",
    position: "top-[-8%] right-[-14%] text-[0.34em] [--drift-x:9vw] [--drift-y:-6svh] [rotate:12deg]",
    delay: "motion-safe:animate-delay-380",
  },
  {
    emoji: "🔨",
    position: "bottom-[-4%] left-[-11%] text-[0.28em] [--drift-x:-7vw] [--drift-y:7svh] [rotate:-8deg]",
    delay: "motion-safe:animate-delay-460",
  },
  {
    emoji: "📱",
    position: "right-[-11%] bottom-[8%] text-[0.28em] [--drift-x:8vw] [--drift-y:6svh] [rotate:10deg]",
    delay: "motion-safe:animate-delay-540",
  },
];

export function ProfileHeader() {
  return (
    <div class="view-timeline-hero relative pin:h-[250svh] pin:overflow-clip">
      <header class="relative pin:sticky pin:top-0 grid pin:h-svh min-h-svh place-items-center bg-canvas px-6 py-[clamp(4rem,10svh,6rem)] text-center max-sm:px-5 print:min-h-0 print:py-12 [&:has(:focus-visible)]:z-2 [&:has(:focus-visible)_[data-hero-motion]]:[animation:none]">
        <div data-hero-motion class="flex pin:animate-hero-recede flex-col items-center">
          <div class="relative font-display text-hero">
            <h1 class="font-normal motion-safe:animate-rise">{profile.name}</h1>
            <For each={stickers}>
              {(sticker) => (
                <span
                  aria-hidden="true"
                  data-hero-motion
                  class={`pointer-events-none absolute pin:animate-hero-drift select-none font-emoji leading-none tracking-normal ${sticker.position}`}>
                  <span class={`block motion-safe:animate-pop ${sticker.delay}`}>{sticker.emoji}</span>
                </span>
              )}
            </For>
          </div>
          <p class="mt-4 font-pixel text-heading text-secondary motion-safe:animate-delay-80 motion-safe:animate-rise max-sm:text-copy">
            {profile.englishName}
            <span aria-hidden="true" class="mx-2 text-muted">
              ·
            </span>
            {profile.role}
          </p>
          <p class="break-anywhere mt-6 break-keep text-lead text-secondary [text-wrap:balance] motion-safe:animate-delay-160 motion-safe:animate-rise">
            {profile.introduction}
          </p>
          <nav
            aria-label="연락처 및 소셜 링크"
            class="mt-8 flex flex-wrap items-center justify-center gap-2 motion-safe:animate-delay-240 motion-safe:animate-rise">
            <For each={profile.links}>
              {(link, index) => {
                const external = link.href.startsWith("https://");
                return (
                  <a
                    href={link.href}
                    target={external ? "_blank" : undefined}
                    rel={external ? "noopener noreferrer" : undefined}
                    class={index() === 0 ? "button-primary" : "button-secondary"}>
                    {link.label}
                  </a>
                );
              }}
            </For>
          </nav>
        </div>
        <div
          aria-hidden="true"
          class="pointer-events-none absolute bottom-6 left-1/2 z-1 media-pin:grid hidden size-[clamp(3.5rem,4vmax,min(6rem,9svh))] -translate-x-1/2 place-items-center motion-safe:animate-delay-700 motion-safe:animate-fade-in print:hidden">
          <span
            data-hero-motion
            class="pointer-events-auto absolute inset-0 pin:animate-hero-flood rounded-full bg-accent"
          />
          <span data-hero-motion class="relative pin:animate-hero-cue">
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              class="size-5 text-on-accent motion-safe:animate-cue-bounce motion-safe:animate-delay-1200">
              <path
                d="M8 2.5v11M3.5 9 8 13.5 12.5 9"
                stroke-width="1.75"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </span>
        </div>
      </header>
    </div>
  );
}
