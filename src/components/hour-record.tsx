import { For } from "solid-js";
import styles from "./hour-record.module.css";

const axis = { start: 11 * 60 + 30, end: 13 * 60 };
const agents = [
  { start: "11:47", end: "12:35" },
  { start: "11:51", end: "12:36" },
  { start: "11:54", end: "12:35" },
  { start: "11:57", end: "12:36" },
  { start: "12:00", end: "12:35" },
];
const ticks = ["11:30", "12:00", "12:30", "13:00"];

function position(time: string): number {
  const [hours, minutes] = time.split(":").map(Number);
  return ((hours * 60 + minutes - axis.start) / (axis.end - axis.start)) * 100;
}

function span(start: string, end: string) {
  return { left: `${position(start)}%`, width: `${position(end) - position(start)}%` };
}

export function HourRecord() {
  return (
    <figure class={styles.record}>
      <figcaption>
        2026년 11월 11일 낮의 실제 기록입니다. 5분 동안 할 일을 다섯 갈래로 나눴고, 12시부터 35분 동안 다섯 에이전트가
        함께 일했습니다. 12시 34분에 변경 여섯 건을 합쳤고, 12시 44분과 49분에 서비스에 반영했습니다.
      </figcaption>
      <div class={styles.chart} aria-hidden="true">
        <div class={styles.ticks}>
          <For each={ticks}>{(tick) => <span style={{ left: `${position(tick)}%` }}>{tick}</span>}</For>
        </div>
        <div class={styles.lane}>
          <span class={styles.mine} style={span("11:40", "11:45")} />
          <span class={styles.label} style={{ left: `${position("11:45")}%` }}>
            서승표
          </span>
        </div>
        <For each={agents}>
          {(agent) => (
            <div class={styles.lane}>
              <span class={styles.agent} style={span(agent.start, agent.end)} />
            </div>
          )}
        </For>
        <For each={["12:34", "12:44", "12:49"]}>
          {(time) => <span class={styles.event} style={{ left: `${position(time)}%` }} />}
        </For>
        <div class={styles.events}>
          <span style={{ left: `${position("12:34")}%` }} data-side="left">
            병합
          </span>
          <span data-side="right">서비스에 반영</span>
        </div>
      </div>
    </figure>
  );
}
