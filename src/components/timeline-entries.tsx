import { For } from "solid-js";
import { EntryDescription, EntryIcon, EntrySubtitle, Period } from "~/components/entry";
import type { RenderedHtml } from "~/lib/portfolio/types";

interface TimelineItem {
  organization: string | null;
  description: RenderedHtml | null;
  startDate: string | null;
  endDate: string | null;
  logo: string | null;
}

const spineClass = [
  "before:absolute before:top-6 before:bottom-0 before:left-[calc(1.5rem-1px)] before:w-0.5 before:rounded-full",
  "before:bg-line before:content-empty max-sm:before:top-5 max-sm:before:left-[calc(1.25rem-1px)] print:before:hidden",
  "after:absolute after:top-6 after:bottom-0 after:left-[calc(1.5rem-1px)] after:hidden after:w-0.5 after:origin-top",
  "after:rounded-full after:bg-accent after:content-empty max-sm:after:top-5 max-sm:after:left-[calc(1.25rem-1px)]",
  "story:after:block story:after:animate-spine",
].join(" ");

export function TimelineEntries<T extends TimelineItem>(props: { items: T[]; label: (item: T) => string }) {
  return (
    <ul role="list" class={`view-timeline-spine relative flex flex-col gap-14 max-sm:gap-12 ${spineClass}`}>
      <For each={props.items}>
        {(item) => (
          <li class="break-anywhere reveal relative z-1 grid grid-cols-[3rem_minmax(0,1fr)] gap-x-5 max-sm:grid-cols-[2.5rem_minmax(0,1fr)] max-sm:gap-x-4 print:break-inside-avoid">
            <EntryIcon src={item.logo} label={item.organization || props.label(item)} variant="timeline" />
            <div class="min-w-0">
              <div class="flex items-baseline justify-between gap-x-6 gap-y-1 max-sm:flex-col">
                <div class="flex min-w-0 flex-col gap-0.5">
                  <h3 class="break-keep font-semibold text-heading text-ink">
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
