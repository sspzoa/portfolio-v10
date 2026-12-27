import type { JSX } from "solid-js";
import styles from "./status-page.module.css";

export function StatusPage(props: { title: string; description: string; children: JSX.Element }) {
  return (
    <main class={styles.page}>
      <h1>{props.title}</h1>
      <p>{props.description}</p>
      {props.children}
    </main>
  );
}
