import { For, Show } from "solid-js";
import { DetailDialog, showDialog } from "~/components/detail-dialog";
import { DateLabel, EntryList, EntrySubtitle } from "~/components/entry";
import type { Award } from "~/lib/portfolio/schemas";

function AwardEntry(props: { award: Award }) {
  let dialog!: HTMLDialogElement;
  const id = () => `award-${props.award.id}-dialog`;
  return (
    <li class="break-anywhere reveal border-line border-t py-6 first:border-t-0 first:pt-0 last:pb-0 print:break-inside-avoid">
      <div class="flex items-baseline justify-between gap-x-6 gap-y-1 max-sm:flex-col">
        <div class="flex min-w-0 flex-col gap-0.5">
          <h3 class="entry-title sm:text-lead">{props.award.name}</h3>
          <EntrySubtitle value={props.award.tier} />
        </div>
        <div class="flex shrink-0 items-center gap-3">
          <Show when={props.award.photos.length}>
            <button
              type="button"
              commandfor={id()}
              command="show-modal"
              onClick={() => showDialog(dialog)}
              aria-haspopup="dialog"
              aria-label={`${props.award.name} 수상 사진 ${props.award.photos.length}장 보기`}
              class="pressable flex min-h-9 cursor-pointer items-center gap-1 rounded-full bg-surface px-3 text-caption text-secondary hover:bg-ink hover:text-canvas">
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                class="size-4"
                fill="none"
                stroke="currentColor"
                stroke-width="1.25">
                <rect x="1.5" y="2" width="13" height="12" rx="2.5" />
                <circle cx="5.5" cy="6" r="1" />
                <path d="m2 12 4-3 2 1.5L11 7l3.5 4" />
              </svg>
              {props.award.photos.length}장
            </button>
          </Show>
          <DateLabel value={props.award.date} />
        </div>
      </div>
      <Show when={props.award.photos.length}>
        <DetailDialog
          fitPhotos
          ref={dialog}
          id={id()}
          title={props.award.name}
          metadata={[props.award.tier, props.award.date].filter(Boolean).join(" / ")}>
          <For each={props.award.photos}>
            {(photo, index) => (
              <img
                src={photo}
                alt={`${props.award.name} 수상 사진 ${index() + 1}`}
                loading="lazy"
                decoding="async"
                class="h-auto min-h-0 w-full object-contain"
              />
            )}
          </For>
        </DetailDialog>
      </Show>
    </li>
  );
}

export function AwardsContent(props: { items: Award[] }) {
  return <EntryList items={props.items}>{(award) => <AwardEntry award={award} />}</EntryList>;
}
