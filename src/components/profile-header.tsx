import { For, Show } from "solid-js";
import { profile } from "~/lib/profile";

export function ProfileHeader() {
  return (
    <div class="view-timeline-hero relative pin:h-[250svh] pin:overflow-clip">
      <header class="relative pin:sticky pin:top-0 grid pin:h-svh min-h-svh place-items-center bg-canvas px-6 py-[clamp(4rem,10svh,6rem)] text-center max-sm:px-5 print:min-h-0 print:py-12 [&:has(:focus-visible)]:z-2 [&:has(:focus-visible)_[data-hero-motion]]:[animation:none]">
        <div
          aria-hidden="true"
          data-hero-motion
          class="pointer-events-none absolute inset-0 pin:animate-hero-recede before:absolute before:inset-0 before:opacity-15 before:content-empty print:hidden before:[background-image:radial-gradient(var(--muted)_1px,transparent_1px)] before:[background-size:24px_24px] before:[mask-image:radial-gradient(ellipse_at_50%_42%,black_10%,transparent_72%)]"
        />
        <div data-hero-motion class="relative flex pin:animate-hero-recede flex-col items-center">
          <h1 class="relative isolate font-display font-normal text-hero motion-safe:animate-rise">
            {profile.name}
            <svg
              aria-hidden="true"
              viewBox="0 0 600 48"
              fill="currentColor"
              class="pointer-events-none absolute bottom-0 left-0 -z-1 w-full text-accent print:hidden motion-safe:[animation:draw-underline_600ms_cubic-bezier(0.4,0,0.2,1)_350ms_backwards]">
              <path d="M7 29C111 5 382-8 580 12Q604 15 592 23C434 14 196 22 21 46Q3 47 7 29Z" />
            </svg>
          </h1>
          <p class="mt-6 font-pixel text-heading text-secondary motion-safe:animate-delay-80 motion-safe:animate-rise max-sm:mt-4 max-sm:text-copy">
            {profile.englishName}
            <span aria-hidden="true" class="mx-2 text-muted">
              ·
            </span>
            {profile.role}
          </p>
          <p class="break-anywhere mt-4 break-keep text-ink text-lead [text-wrap:balance] motion-safe:animate-delay-160 motion-safe:animate-rise max-sm:text-copy">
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
                    class={`group pressable gap-2 max-sm:gap-1 max-sm:px-[clamp(0.5rem,6vw-0.7rem,1rem)] max-sm:text-caption ${index() === 0 ? "button-primary" : "button-secondary"}`}>
                    <Show when={!external}>
                      <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" class="size-4">
                        <g stroke-width="1.6" stroke-linejoin="round">
                          <rect x="2" y="4" width="16" height="12" rx="3" />
                          <path d="m3 6 7 5 7-5" />
                        </g>
                      </svg>
                    </Show>
                    {link.label}
                    <Show when={external}>
                      <span
                        aria-hidden="true"
                        class="font-text motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5">
                        ↗
                      </span>
                    </Show>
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
