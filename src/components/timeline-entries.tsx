import { createMemo, For, Show } from "solid-js";
import { EntryDescription, EntryIcon, EntrySubtitle, Period } from "~/components/entry";
import { isOngoing } from "~/lib/format-date";
import type { RenderedHtml } from "~/lib/portfolio/types";

interface TimelineItem {
  organization: string | null;
  description: RenderedHtml | null;
  startDate: string | null;
  endDate: string | null;
  logo: string | null;
}

const connectorClass = [
  "[&:has(+li_.view-timeline-ring-center)]:[--ring-inset:0.375rem]",
  "before:absolute before:top-12 before:-bottom-20 before:left-[calc(1.5rem-1px)] before:-z-1 before:w-0.5",
  "before:bg-line before:content-empty max-sm:before:top-10 max-sm:before:-bottom-17 max-sm:before:left-[calc(1.25rem-1px)]",
  "last:before:hidden print:before:hidden",
  "after:absolute after:top-12 after:bottom-[calc(var(--ring-inset,0rem)-3.5rem)] after:left-[calc(1.5rem-1px)] after:-z-1 after:hidden after:w-0.5",
  "after:origin-top after:bg-accent after:content-empty max-sm:after:top-10 max-sm:after:bottom-[calc(var(--ring-inset,0rem)-3rem)]",
  "max-sm:after:left-[calc(1.25rem-1px)] story:after:block story:after:animate-spine last:after:hidden",
].join(" ");

function TimelineRing() {
  return (
    <div
      aria-hidden="true"
      class="view-timeline-ring-center pointer-events-none absolute -inset-1.5 -z-1 rounded-[1.25rem] bg-canvas max-sm:rounded-[1rem]">
      <svg aria-hidden="true" viewBox="0 0 60 60" fill="none" class="size-full text-accent">
        <path
          d="M29 1H40A19 19 0 0 1 59 20V40A19 19 0 0 1 40 59H20A19 19 0 0 1 1 40V20A19 19 0 0 1 20 1Z"
          pathLength="1"
          stroke="currentColor"
          stroke-width="2"
          stroke-dasharray="1 2"
          class="story:animate-ring"
        />
      </svg>
    </div>
  );
}

function compareDates(a: string | null, b: string | null, missing: number) {
  if (a === b) return 0;
  if (a === null) return missing;
  if (b === null) return -missing;
  return a < b ? -1 : 1;
}

function chronological<T extends TimelineItem>(items: T[]) {
  return [...items].sort(
    (a, b) =>
      Number(isOngoing(a.startDate, a.endDate)) - Number(isOngoing(b.startDate, b.endDate)) ||
      compareDates(a.startDate, b.startDate, -1) ||
      compareDates(a.endDate, b.endDate, 1),
  );
}

export function TimelineEntries<T extends TimelineItem>(props: { items: T[]; label: (item: T) => string }) {
  const items = createMemo(() => chronological(props.items));
  return (
    <ul role="list" class="flex flex-col gap-14 max-sm:gap-12">
      <For each={items()}>
        {(item) => (
          <li
            class={`break-anywhere reveal relative z-1 grid grid-cols-[3rem_minmax(0,1fr)] gap-x-5 max-sm:grid-cols-[2.5rem_minmax(0,1fr)] max-sm:gap-x-4 print:break-inside-avoid ${connectorClass}`}>
            <div class="relative self-start">
              <Show when={isOngoing(item.startDate, item.endDate)}>
                <TimelineRing />
              </Show>
              <EntryIcon src={item.logo} label={item.organization || props.label(item)} variant="timeline" />
            </div>
            <div class="min-w-0">
              <div class="flex items-baseline justify-between gap-x-6 gap-y-1 max-sm:flex-col">
                <div class="flex min-w-0 flex-col gap-0.5">
                  <h3 class="break-keep font-semibold text-heading text-ink sm:text-[1.375rem]">
                    {item.organization || props.label(item)}
                  </h3>
                  <EntrySubtitle value={item.organization ? props.label(item) : null} />
                </div>
                <Period start={item.startDate} end={item.endDate} ongoing />
              </div>
              <EntryDescription html={item.description} />
            </div>
          </li>
        )}
      </For>
    </ul>
  );
}
