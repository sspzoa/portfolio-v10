import { createMemo, For, Show } from "solid-js";
import { EntryList, EntrySubtitle } from "~/components/entry";
import { formatPeriod } from "~/lib/format-date";
import type { Activity } from "~/lib/portfolio/schemas";

function activityYear(item: Activity) {
  return (item.startDate ?? item.endDate)?.slice(0, 4) ?? "기타";
}

function spansMonths(item: Activity) {
  return item.startDate && item.endDate && item.startDate !== item.endDate;
}

function activityPeriod(item: Activity) {
  const date = item.startDate ?? item.endDate;
  if (!date || spansMonths(item)) return formatPeriod(item.startDate, item.endDate);
  return `${Number(date.slice(5))}월`;
}

export function ActivitiesContent(props: { items: Activity[] }) {
  const groups = createMemo(() => Array.from(Map.groupBy(props.items, activityYear)));
  return (
    <div class="flex flex-col gap-10">
      <For each={groups()}>
        {([year, items]) => (
          <div>
            <h3 class="reveal mb-4 flex items-center gap-3 font-normal font-pixel text-title after:h-px after:flex-1 after:bg-line after:content-empty print:break-after-avoid">
              {year}
            </h3>
            <EntryList items={items}>
              {(item) => (
                <li
                  class={`reveal flex items-baseline justify-between gap-3 py-3 first:pt-0 last:pb-0 print:break-inside-avoid ${spansMonths(item) ? "max-sm:flex-col max-sm:gap-1" : ""}`}>
                  <div class="min-w-0 break-keep [overflow-wrap:anywhere]">
                    <h4 class="entry-title [text-wrap:balance]">{item.name}</h4>
                    <EntrySubtitle value={[item.role, ...item.hosts].filter(Boolean).join(" · ")} />
                  </div>
                  <Show when={activityPeriod(item)}>
                    {(period) => <p class="meta-label shrink-0 text-right">{period()}</p>}
                  </Show>
                </li>
              )}
            </EntryList>
          </div>
        )}
      </For>
    </div>
  );
}
