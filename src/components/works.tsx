import { For, Show } from "solid-js";
import { Picture } from "~/components/picture";
import { Section } from "~/components/section";
import { colorPair } from "~/lib/color";
import { captureTransition, workPath } from "~/lib/seo";
import type { WorkSummary } from "~/lib/views";
import styles from "./works.module.css";

export function Works(props: { works: WorkSummary[] }) {
  return (
    <Section id="works" title="그 밖에 만든 것">
      <ul class={styles.list}>
        <For each={props.works}>
          {(work) => (
            <li>
              <a href={workPath(work.slug)} class={styles.work} style={colorPair(work.color)}>
                <span class={styles.tile} data-device={work.capture?.device}>
                  <Show when={work.capture}>
                    {(capture) => (
                      <Picture
                        source={capture()}
                        alt=""
                        sizes="(min-width: 40rem) 9rem, 7rem"
                        transitionName={captureTransition(work.slug, capture().name)}
                      />
                    )}
                  </Show>
                </span>
                <span class={styles.text}>
                  <strong>{work.name}</strong>
                  <span>{work.summary}</span>
                  <small>
                    {work.period}
                    <Show when={work.award}>{(award) => <b>{award()}</b>}</Show>
                  </small>
                </span>
              </a>
            </li>
          )}
        </For>
      </ul>
    </Section>
  );
}
