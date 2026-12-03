import { For, type JSX, Show } from "solid-js";
import { RichText } from "~/components/rich-text";
import { formatPeriod, isOngoing } from "~/lib/format-date";
import type { RenderedHtml } from "~/lib/portfolio/types";

const iconVariants = {
  entry: {
    tile: "size-10 shrink-0 rounded-tile p-1",
    image: "size-full rounded-[calc(var(--radius-tile)-0.25rem)] object-contain",
    size: 30,
  },
  timeline: {
    tile: "size-12 shrink-0 rounded-[0.875rem] p-1.5 max-sm:size-10 max-sm:rounded-tile max-sm:p-1",
    image: "size-full rounded-[0.5rem] object-contain max-sm:rounded-[calc(var(--radius-tile)-0.25rem)]",
    size: 36,
  },
  skill: {
    tile: "size-6 shrink-0 rounded-[0.375rem] p-0.5",
    image: "size-full object-contain",
    size: 18,
  },
};

export function EntryList<T>(props: { items: T[]; children: (item: T) => JSX.Element }) {
  return (
    <ul role="list" class="flex flex-col">
      <For each={props.items}>{(item) => props.children(item)}</For>
    </ul>
  );
}

const currentRing = "ring-2 ring-accent ring-offset-2 ring-offset-canvas";

export function EntryIcon(props: {
  src: string | null;
  label: string;
  variant?: keyof typeof iconVariants;
  current?: boolean;
}) {
  const variant = () => iconVariants[props.variant ?? "entry"];
  const tile = () => (props.current ? `${variant().tile} ${currentRing}` : variant().tile);
  return (
    <Show
      when={props.src}
      fallback={
        <div
          aria-hidden="true"
          class={`grid select-none place-items-center bg-surface font-semibold text-caption text-muted ${tile()}`}>
          {Array.from(props.label)[0]}
        </div>
      }>
      {(src) => (
        <div class={`border border-tile-line bg-tile ${tile()}`}>
          <img
            src={src()}
            alt=""
            width={variant().size}
            height={variant().size}
            loading="lazy"
            decoding="async"
            draggable={false}
            class={variant().image}
          />
        </div>
      )}
    </Show>
  );
}

export function EntrySubtitle(props: { value: string | null }) {
  return (
    <Show when={props.value}>
      <p class="text-caption text-secondary">{props.value}</p>
    </Show>
  );
}

export function EntryDescription(props: { html: RenderedHtml | null }) {
  return (
    <Show when={props.html}>
      {(html) => (
        <div class="mt-4">
          <RichText>{html()}</RichText>
        </div>
      )}
    </Show>
  );
}

export function DateLabel(props: { value: string | null; current?: boolean }) {
  return (
    <Show when={props.value}>
      <p class="meta-label flex items-baseline gap-2 whitespace-nowrap leading-[calc(var(--text-body)*var(--leading-body))]">
        <Show when={props.current}>
          <span aria-hidden="true" class="size-1.5 shrink-0 self-center rounded-full bg-accent" />
        </Show>
        {props.value}
      </p>
    </Show>
  );
}

export function Period(props: { start: string | null; end: string | null; ongoing?: boolean }) {
  return (
    <DateLabel
      value={formatPeriod(props.start, props.end, { ongoing: props.ongoing })}
      current={Boolean(props.ongoing) && isOngoing(props.start, props.end)}
    />
  );
}
