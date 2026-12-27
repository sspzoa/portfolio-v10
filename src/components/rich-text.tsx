import type { RenderedHtml } from "~/lib/views";
import styles from "./rich-text.module.css";

export function RichText(props: { html: RenderedHtml; class?: string }) {
  return <div class={`${styles.text} ${props.class ?? ""}`} innerHTML={props.html} />;
}
