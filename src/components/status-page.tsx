import type { JSX } from "solid-js";

export function StatusPage(props: { title: string; description: string; children: JSX.Element }) {
  return (
    <main class="page-column flex min-h-svh flex-col justify-center py-24">
      <h1 class="font-display font-normal text-chapter">{props.title}</h1>
      <p class="mt-4 text-lead text-secondary">{props.description}</p>
      {props.children}
    </main>
  );
}
