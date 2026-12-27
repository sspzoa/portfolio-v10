import { createMemo, For, Show } from "solid-js";
import { RichText } from "~/components/rich-text";
import { Section } from "~/components/section";
import { monthsSince } from "~/lib/dates";
import type { PlaceView } from "~/lib/views";
import styles from "./timetable.module.css";

export function Timetable(props: { places: PlaceView[]; today: string }) {
  const axis = createMemo(() => {
    const first = Math.min(...props.places.map((place) => Number(place.start.slice(0, 4))));
    const last = Number(props.today.slice(0, 4));
    return { first, years: Array.from({ length: last - first + 1 }, (_, index) => first + index) };
  });
  const position = (date: string) => (monthsSince(axis().first, date) / (axis().years.length * 12)) * 100;
  const groups = createMemo(() => Array.from(Map.groupBy(props.places, (place) => place.group)));

  return (
    <Section id="places" title="일하고 배운 곳">
      <div class={styles.table} style={{ "--years": axis().years.length }}>
        <div class={styles.axis} aria-hidden="true">
          <For each={axis().years}>{(year) => <span>{year}</span>}</For>
        </div>
        <For each={groups()}>
          {([group, places]) => (
            <section aria-labelledby={`places-${group}`} class={styles.group}>
              <h3 id={`places-${group}`}>{group}</h3>
              <ul>
                <For each={places}>
                  {(place) => (
                    <li>
                      <details>
                        <summary>
                          <span class={styles.name}>
                            <strong>{place.name}</strong>
                            <span>{place.role}</span>
                          </span>
                          <span class={styles.track}>
                            <span
                              class={styles.bar}
                              data-current={place.end === null || undefined}
                              style={{
                                left: `${position(place.start)}%`,
                                width: `${Math.max(position(place.end ?? props.today) - position(place.start), 1)}%`,
                              }}
                            />
                            <span
                              class={styles.period}
                              data-side={position(place.start) > 50 ? "before" : "inside"}
                              style={{
                                left: position(place.start) > 50 ? undefined : `${position(place.start)}%`,
                                right: position(place.start) > 50 ? `${100 - position(place.start)}%` : undefined,
                              }}>
                              {place.period}
                            </span>
                          </span>
                        </summary>
                        <Show when={place.description}>
                          {(html) => <RichText html={html()} class={styles.description} />}
                        </Show>
                      </details>
                    </li>
                  )}
                </For>
              </ul>
            </section>
          )}
        </For>
      </div>
    </Section>
  );
}
