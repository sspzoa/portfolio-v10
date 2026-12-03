import type { JSX } from "solid-js";

export function StatusPage(props: { emoji: string; title: string; description: string; children: JSX.Element }) {
  return (
    <main class="page-column flex min-h-svh flex-col justify-center py-24">
      <span aria-hidden="true" class="select-none font-emoji text-[3rem] leading-none motion-safe:animate-pop">
        {props.emoji}
      </span>
      <h1 class="mt-6 font-display font-normal text-chapter">{props.title}</h1>
      <p class="mt-4 text-lead text-secondary">{props.description}</p>
      {props.children}
    </main>
  );
}
