import { For, type JSX, Show } from "solid-js";
import { Section } from "~/components/section";
import type { HomeView, RecordView } from "~/lib/views";
import styles from "./records.module.css";

export function Records(props: Pick<HomeView, "talks" | "events" | "skills" | "certificates">) {
  return (
    <Section id="records" title="나머지 기록">
      <div class={styles.records}>
        <Row title="쓰는 기술">
          <dl class={styles.skills}>
            <For each={props.skills}>
              {(group) => (
                <div>
                  <dt>{group.name}</dt>
                  <dd>
                    <Show when={group.main.length}>
                      <strong>{group.main.join(", ")}</strong>
                    </Show>
                    <Show when={group.main.length && group.other.length}>, </Show>
                    {group.other.join(", ")}
                  </dd>
                </div>
              )}
            </For>
          </dl>
        </Row>
        <Row title="발표">
          <RecordList items={props.talks} />
        </Row>
        <Row title="자격">
          <RecordList items={props.certificates.main} />
          <Show when={props.certificates.other.length}>
            <More label={`그 밖의 자격 ${props.certificates.other.length}개`}>
              <RecordList items={props.certificates.other} />
            </More>
          </Show>
        </Row>
        <Row title="참가와 전시">
          <RecordList items={props.events.slice(0, 5)} />
          <Show when={props.events.length > 5}>
            <More label={`이전 행사 ${props.events.length - 5}개`}>
              <RecordList items={props.events.slice(5)} />
            </More>
          </Show>
        </Row>
      </div>
    </Section>
  );
}

function Row(props: { title: string; children: JSX.Element }) {
  return (
    <section class={styles.row}>
      <h3>{props.title}</h3>
      <div>{props.children}</div>
    </section>
  );
}

function More(props: { label: string; children: JSX.Element }) {
  return (
    <details class={styles.more}>
      <summary>{props.label}</summary>
      {props.children}
    </details>
  );
}

function RecordList(props: { items: RecordView[] }) {
  return (
    <ul class={styles.list}>
      <For each={props.items}>
        {(item) => (
          <li>
            <span>{item.name}</span>
            <Show when={item.note}>{(note) => <small>{note()}</small>}</Show>
            <time>{item.date}</time>
          </li>
        )}
      </For>
    </ul>
  );
}
