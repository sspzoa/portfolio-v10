import { createMemo, createSignal, For, type JSX, onCleanup, onMount, Show } from "solid-js";
import { createStore } from "solid-js/store";
import { Picture } from "~/components/picture";
import { Section } from "~/components/section";
import { workPath } from "~/lib/seo";
import { stripStyles } from "~/lib/strips";
import type { AwardView, PictureSource } from "~/lib/views";
import styles from "./awards.module.css";

type AwardWithPhoto = AwardView & { photo: PictureSource };

function hasPhoto(award: AwardView): award is AwardWithPhoto {
  return award.photo !== null;
}

function flipLabel(original: boolean) {
  return original ? "AI 복원본 보기" : "원본 사진 보기";
}

function AwardImage(props: {
  award: AwardWithPhoto;
  original: boolean;
  onClick: () => void;
  style?: JSX.CSSProperties;
  active?: boolean;
  select?: () => void;
}) {
  const sizes = "(min-width: 56rem) 30rem, min(100vw, 32rem)";
  const canFlip = () => props.active !== false && props.award.document;
  let preview: ReturnType<typeof setTimeout> | undefined;
  const cancelPreview = () => clearTimeout(preview);
  onCleanup(cancelPreview);

  return (
    <button
      type="button"
      class={props.style ? styles.bar : styles.inline}
      style={props.style}
      data-on={props.active || undefined}
      tabindex={props.active === false ? -1 : undefined}
      disabled={props.active !== false && !props.award.document}
      aria-label={`${props.award.name} ${canFlip() ? flipLabel(props.original) : "상장 보기"}`}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse" && props.active === false && props.select) {
          preview = setTimeout(props.select, 150);
        }
      }}
      onPointerLeave={cancelPreview}
      onClick={() => {
        cancelPreview();
        if (props.active === false) props.select?.();
        else props.onClick();
      }}>
      <span class={styles.paper}>
        <span class={styles.sheet} data-original={props.original || undefined}>
          <Show when={props.award.document}>
            {(document) => <Picture source={document()} alt={`${props.award.name} AI 복원본`} sizes={sizes} />}
          </Show>
          <Picture source={props.award.photo} alt={`${props.award.name} 원본 사진`} sizes={sizes} />
        </span>
        <Show when={props.award.document}>
          <span class={styles.caption}>
            {props.original ? "원본 사진" : "AI 복원본"}
            <span>{flipLabel(props.original)}</span>
          </span>
        </Show>
      </span>
    </button>
  );
}

export function Awards(props: { awards: AwardView[] }) {
  const photos = createMemo(() => props.awards.filter(hasPhoto));
  const [selected, setSelected] = createSignal(0);
  const [originals, setOriginal] = createStore<Record<string, boolean>>({});
  const [wide, setWide] = createSignal(false);
  const strips = createMemo(() => stripStyles(photos().length, selected(), photos().length === 1 ? 100 : 76));

  onMount(() => {
    const query = matchMedia("(min-width: 56rem)");
    const update = () => setWide(query.matches);
    update();
    query.addEventListener("change", update);
    onCleanup(() => query.removeEventListener("change", update));
  });

  function flip(award: AwardView) {
    if (award.document) setOriginal(award.id, (value) => !value);
  }

  return (
    <Section id="awards" title="받은 상">
      <div class={styles.layout}>
        <ol class={styles.list}>
          <For each={props.awards}>
            {(award) => {
              const [open, setOpen] = createSignal(false);
              const active = () => photos()[selected()] === award;
              const select = () => hasPhoto(award) && setSelected(photos().indexOf(award));
              return (
                <li data-on={active() || undefined}>
                  <button
                    type="button"
                    class={styles.heading}
                    disabled={!award.photo}
                    aria-expanded={!wide() && award.photo ? open() : undefined}
                    onClick={() => {
                      if (!wide()) setOpen((value) => !value);
                      else if (active()) flip(award);
                      else select();
                    }}
                    onPointerEnter={(event) => event.pointerType === "mouse" && select()}
                    onFocus={(event) => event.currentTarget.matches(":focus-visible") && select()}>
                    <strong>{award.name}</strong>
                    <span>{award.date}</span>
                    <Show when={wide() && active() && award.document}>
                      <span class="visually-hidden">{flipLabel(originals[award.id])}</span>
                    </Show>
                  </button>
                  <p>
                    {award.tier}
                    <Show when={award.project}>
                      {(project) => <a href={workPath(project().slug)}>{project().name}</a>}
                    </Show>
                    <Show when={award.photo}>
                      {(photo) => (
                        <noscript>
                          <a href={photo().fallback}>원본 사진 보기</a>
                        </noscript>
                      )}
                    </Show>
                  </p>
                  <Show when={!wide() && open() && hasPhoto(award) && award}>
                    {(item) => <AwardImage award={item()} original={originals[award.id]} onClick={() => flip(award)} />}
                  </Show>
                </li>
              );
            }}
          </For>
        </ol>
        <div class={styles.bars}>
          <For each={photos()}>
            {(award, index) => (
              <AwardImage
                award={award}
                style={strips()[index()]}
                active={selected() === index()}
                original={originals[award.id]}
                select={() => setSelected(index())}
                onClick={() => flip(award)}
              />
            )}
          </For>
        </div>
      </div>
    </Section>
  );
}
