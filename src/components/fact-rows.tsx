import { For } from "solid-js";
import type { Fact } from "~/lib/views";

export function FactRows(props: { rows: Fact[] }) {
  return (
    <For each={props.rows}>
      {(row) => (
        <div>
          <dt>{row.label}</dt>
          <dd>{row.value}</dd>
        </div>
      )}
    </For>
  );
}
