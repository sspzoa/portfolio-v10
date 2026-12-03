import { type JSX, Match, Show, Switch } from "solid-js";
import type { SectionResult } from "~/lib/portfolio/types";

const layouts = {
  rail: {
    section: "lg:grid lg:grid-cols-rail lg:items-start lg:gap-x-16",
    heading: "lg:sticky lg:top-24 print:static!",
    content: "max-lg:mt-10",
  },
  wide: { section: "", heading: "", content: "mt-10 lg:mt-14" },
};

export function Section<T>(props: {
  id: string;
  title: string;
  emoji: string;
  result: SectionResult<T>;
  layout?: keyof typeof layouts;
  children: (data: NonNullable<T>) => JSX.Element;
}) {
  const data = () => props.result.data;
  const hasContent = () => {
    const value = data();
    return props.result.error !== null || (value != null && (!Array.isArray(value) || value.length > 0));
  };
  const layout = () => layouts[props.result.error === null ? (props.layout ?? "rail") : "rail"];
  return (
    <Show when={hasContent()}>
      <section
        aria-labelledby={`${props.id}-title`}
        class={`py-24 [counter-increment:chapter] max-sm:py-16 print:py-8 ${layout().section}`}>
        <div class={`print:break-after-avoid ${layout().heading}`}>
          <div aria-hidden="true" class="flex items-center gap-3">
            <span class="rounded-full bg-accent px-2.5 font-pixel text-caption text-on-accent leading-6 before:content-[counter(chapter,decimal-leading-zero)]" />
            <span class="story:animate-reveal-pop font-emoji text-[1.75rem] leading-none">{props.emoji}</span>
          </div>
          <h2 id={`${props.id}-title`} class="mt-4 story:animate-reveal font-display font-normal text-chapter">
            {props.title}
          </h2>
        </div>
        <div class={`min-w-0 ${layout().content}`}>
          <Switch>
            <Match when={props.result.error}>{(message) => <p class="text-muted">{message()}</p>}</Match>
            <Match when={data()} keyed>
              {(value) => props.children(value)}
            </Match>
          </Switch>
        </div>
      </section>
    </Show>
  );
}
