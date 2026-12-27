import { createMemo, createSignal, For, Show } from "solid-js";
import { Picture } from "~/components/picture";
import { Section } from "~/components/section";
import { workPath } from "~/lib/seo";
import { stripStyles } from "~/lib/strips";
import type { AwardView } from "~/lib/views";
import styles from "./awards.module.css";

export function Awards(props: { awards: AwardView[] }) {
  const [selected, setSelected] = createSignal(0);
  const strips = createMemo(() => stripStyles(props.awards.length, selected(), 76));
  const [opened, setOpened] = createSignal<ReadonlySet<number>>(new Set());

  function open(index: number) {
    setSelected(index);
    setOpened((current) => {
      const next = new Set(current);
      if (!next.delete(index)) next.add(index);
      return next;
    });
  }

  return (
    <Section id="awards" title="받은 상">
      <div class={styles.layout}>
        <ol class={styles.list}>
          <For each={props.awards}>
            {(award, index) => (
              <li data-on={selected() === index() || undefined}>
                <button
                  type="button"
                  onClick={() => open(index())}
                  onPointerEnter={(event) => event.pointerType === "mouse" && setSelected(index())}
                  onFocus={(event) => event.currentTarget.matches(":focus-visible") && setSelected(index())}>
                  <strong>{award.name}</strong>
                  <span>{award.date}</span>
                </button>
                <p>
                  {award.tier}
                  <Show when={award.project}>
                    {(project) => <a href={workPath(project().slug)}>{project().name}</a>}
                  </Show>
                </p>
                <Show when={opened().has(index()) && award.photo}>
                  {(photo) => (
                    <div class={styles.inline}>
                      <Picture source={photo()} alt={`${award.name} 상장`} sizes="100vw" />
                    </div>
                  )}
                </Show>
              </li>
            )}
          </For>
        </ol>
        <div class={styles.bars} aria-hidden="true">
          <For each={props.awards}>
            {(award, index) => (
              <Show when={award.photo}>
                {(photo) => (
                  <button
                    type="button"
                    tabindex={-1}
                    class={styles.bar}
                    style={strips()[index()]}
                    onClick={() => setSelected(index())}
                    onPointerEnter={(event) => event.pointerType === "mouse" && setSelected(index())}>
                    <Picture source={photo()} alt="" sizes="30rem" />
                  </button>
                )}
              </Show>
            )}
          </For>
        </div>
      </div>
    </Section>
  );
}
