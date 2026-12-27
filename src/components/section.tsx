import type { JSX } from "solid-js";
import styles from "./section.module.css";

export function Section(props: { id: string; title: string; class?: string; children: JSX.Element }) {
  return (
    <section aria-labelledby={`${props.id}-title`} class={`${styles.section} ${props.class ?? ""}`}>
      <h2 id={`${props.id}-title`}>{props.title}</h2>
      {props.children}
    </section>
  );
}
