import type { JSX } from "solid-js";

export function GroupDisclosure(props: { label: string; count: number; class: string; children: JSX.Element }) {
  return (
    <details class={`disclosure [&[open]>summary]:mb-8 ${props.class}`}>
      <summary class="disclosure-summary pressable reveal">
        <span>{props.label}</span>
        <span class="font-normal font-pixel opacity-60">{props.count}개</span>
      </summary>
      {props.children}
    </details>
  );
}
