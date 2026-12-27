import { For } from "solid-js";
import { HourRecord } from "~/components/hour-record";
import { RichText } from "~/components/rich-text";
import { profile } from "~/lib/profile";
import type { HomeView } from "~/lib/views";
import styles from "./closing.module.css";

export function Closing(props: { about: HomeView["about"]; practices: HomeView["practices"] }) {
  return (
    <>
      <section id="about" aria-labelledby="about-title" class={styles.closing}>
        <h2 id="about-title">{profile.closing}</h2>
        <RichText html={props.about} class={styles.about} />
      </section>
      <section aria-labelledby="practice-title" class={styles.practice}>
        <h2 id="practice-title">AI 에이전트와 일할 때는</h2>
        <ol class={styles.clauses}>
          <For each={props.practices}>
            {(practice) => (
              <li>
                <h3>{practice.clause}</h3>
                <p>{practice.body}</p>
              </li>
            )}
          </For>
        </ol>
        <HourRecord />
      </section>
    </>
  );
}
