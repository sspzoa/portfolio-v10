import { createAsync, type RouteDefinition, type RouteSectionProps } from "@solidjs/router";
import { Show } from "solid-js";
import { NotFound } from "~/components/not-found";
import { PageMetadata } from "~/components/page-metadata";
import { WorkPage } from "~/components/work/work-page";
import { profile } from "~/lib/profile";
import { getWork } from "~/lib/queries";
import { workPath, workSocialSize } from "~/lib/seo";

export const route = {
  preload: ({ params }) => getWork(params.slug ?? ""),
} satisfies RouteDefinition;

export default function Work(props: RouteSectionProps) {
  const work = createAsync(() => getWork(props.params.slug ?? ""));
  return (
    <Show when={work() !== undefined}>
      <Show when={work()} fallback={<NotFound />}>
        {(view) => (
          <>
            <PageMetadata
              title={`${view().name}, ${profile.name}`}
              description={view().summary}
              path={workPath(view().slug)}
              image={{ url: view().socialImage, ...workSocialSize, alt: `${view().name} 대표 이미지` }}
              extendedFonts={view().extendedFonts}
            />
            <WorkPage work={view()} />
          </>
        )}
      </Show>
    </Show>
  );
}
