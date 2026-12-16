import { type JSX, Show } from "solid-js";
import { EntryIcon } from "~/components/entry";

function supportsCommands() {
  return "commandForElement" in HTMLButtonElement.prototype;
}

let shieldTimer: ReturnType<typeof setTimeout> | undefined;

export function showDialog(dialog: HTMLDialogElement) {
  if (!supportsCommands() && !dialog.open) dialog.showModal();
}

function shieldPage() {
  const root = document.documentElement;
  root.toggleAttribute("data-dialog-shield", true);
  clearTimeout(shieldTimer);
  shieldTimer = setTimeout(() => root.removeAttribute("data-dialog-shield"), 400);
}

function isBackdrop(event: MouseEvent) {
  const dialog = event.currentTarget as HTMLDialogElement;
  if (event.target !== dialog) return false;
  const box = dialog.getBoundingClientRect();
  return event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom;
}

export function DetailDialog(props: {
  id: string;
  title: string;
  metadata: string | null;
  icon?: string | null;
  fitPhotos?: boolean;
  ref: HTMLDialogElement | ((element: HTMLDialogElement) => void);
  children: JSX.Element;
}) {
  let pressedBackdrop = false;
  return (
    <dialog
      ref={props.ref}
      id={props.id}
      aria-labelledby={`${props.id}-title`}
      closedby="closerequest"
      onPointerDown={(event) => {
        pressedBackdrop = isBackdrop(event);
        if (pressedBackdrop) event.preventDefault();
      }}
      on:click={(event: MouseEvent & { currentTarget: HTMLDialogElement }) => {
        const dismiss = pressedBackdrop && isBackdrop(event);
        pressedBackdrop = false;
        if (!dismiss) return;
        event.preventDefault();
        event.currentTarget.close();
      }}
      onClose={shieldPage}
      classList={{ "[&[open]]:flex": props.fitPhotos, "flex-col": props.fitPhotos }}
      class="m-auto max-h-[calc(100dvh-4rem)] w-[min(100%-2.5rem,46rem)] max-w-none overflow-y-auto overscroll-contain rounded-card border border-line bg-canvas text-ink max-sm:max-h-[calc(100dvh-2rem)] max-sm:w-[calc(100%-2rem)] [&::backdrop]:bg-black/60 motion-safe:[&[open]::backdrop]:animate-fade-in motion-safe:[&[open]]:animate-dialog-in">
      <div class={props.fitPhotos ? "contents" : undefined}>
        <div class="sticky top-0 z-1 flex shrink-0 items-center gap-3 border-line border-b bg-canvas px-8 py-5 max-sm:px-5 max-sm:py-4">
          <Show when={props.icon !== undefined}>
            <EntryIcon src={props.icon ?? null} label={props.title} />
          </Show>
          <div class="flex min-w-0 flex-1 flex-col gap-0.5">
            <h3
              id={`${props.id}-title`}
              class="break-anywhere break-keep font-display font-normal text-heading text-ink">
              {props.title}
            </h3>
            <Show when={props.metadata}>{(metadata) => <p class="meta-label">{metadata()}</p>}</Show>
          </div>
          <button
            type="button"
            commandfor={props.id}
            command="close"
            onClick={(event) => {
              if (!supportsCommands()) event.currentTarget.closest("dialog")?.close();
            }}
            aria-label="닫기"
            class="pressable grid size-11 shrink-0 cursor-pointer place-items-center rounded-full bg-surface text-ink hover:bg-ink hover:text-canvas focus-visible:rounded-full">
            <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" class="size-4">
              <path d="M3 3l10 10M13 3 3 13" stroke-width="1.5" stroke-linecap="round" />
            </svg>
          </button>
        </div>
        <div
          class={
            props.fitPhotos
              ? "flex min-h-0 flex-col gap-2 p-[clamp(0.5rem,2dvh,1rem)]"
              : "flex flex-col gap-6 px-8 pt-6 pb-8 max-sm:p-5"
          }>
          {props.children}
        </div>
      </div>
    </dialog>
  );
}
