import { type JSX, Match, Show, Switch } from "solid-js";
import type { SectionResult } from "~/lib/portfolio/types";

const layouts = {
  rail: {
    section: "lg:grid lg:grid-cols-rail lg:items-start lg:gap-x-16",
    heading: "lg:sticky lg:top-24 print:static!",
    content: "max-lg:mt-8",
  },
  wide: { section: "", heading: "", content: "mt-10 lg:mt-14" },
};

export function Section<T>(props: {
  id: string;
  englishTitle: string;
  title: string;
  result: SectionResult<T>;
  layout?: keyof typeof layouts;
  children: (data: NonNullable<T>) => JSX.Element;
}) {
  const data = () => props.result.data;
  const headingId = () => `${props.id}-title`;
  const hasContent = () => {
    const value = data();
    return props.result.error !== null || (value != null && (!Array.isArray(value) || value.length > 0));
  };
  const layout = () => layouts[props.result.error === null ? (props.layout ?? "rail") : "rail"];
  return (
    <Show when={hasContent()}>
      <section aria-labelledby={headingId()} class={`py-20 max-sm:py-12 print:py-8 ${layout().section}`}>
        <div
          class={`flex flex-col items-start gap-4 max-lg:gap-3 print:break-inside-avoid print:break-after-avoid ${layout().heading}`}>
          <span
            aria-hidden="true"
            lang="en"
            class="grid h-8 place-items-center rounded-full bg-accent px-3.5 font-pixel text-on-accent max-sm:h-7 max-sm:text-caption">
            {props.englishTitle}
          </span>
          <h2 id={headingId()} class="story:animate-reveal font-display font-normal text-chapter">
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
