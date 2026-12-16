import { createMemo, For, Show } from "solid-js";
import { DetailDialog, showDialog } from "~/components/detail-dialog";
import { EntryIcon } from "~/components/entry";
import { GroupDisclosure } from "~/components/group-disclosure";
import { RichText } from "~/components/rich-text";
import { formatPeriod } from "~/lib/format-date";
import type { RenderedProject } from "~/lib/portfolio/types";

const cardButtonClass = [
  "cursor-pointer text-left [-webkit-tap-highlight-color:transparent] after:absolute after:inset-0 after:content-empty",
  "focus-visible:outline-none focus-visible:after:[outline:2px_solid_var(--accent-text)] focus-visible:after:outline-offset-4",
  "print:after:hidden",
].join(" ");

const columnStaggerClass = [
  "at-sm:even:story:[animation-range:entry_3rem_entry_16rem]",
  "lg:[&:nth-child(3n+2)]:story:[animation-range:entry_3rem_entry_16rem]",
  "lg:[&:nth-child(3n)]:story:[animation-range:entry_6rem_entry_19rem]",
].join(" ");

function projectMetadata(project: RenderedProject) {
  return [
    formatPeriod(project.startDate, project.endDate),
    project.teamSize !== null ? `${project.teamSize}인 프로젝트` : null,
  ]
    .filter(Boolean)
    .join(" · ");
}

function ProjectTags(props: { tags: string[] }) {
  return (
    <Show when={props.tags.length}>
      <ul role="list" class="flex flex-wrap gap-1.5">
        <For each={props.tags}>
          {(tag) => (
            <li
              title={tag}
              class="max-w-full truncate rounded-full bg-surface px-3 text-caption text-secondary leading-7 tracking-normal">
              {tag}
            </li>
          )}
        </For>
      </ul>
    </Show>
  );
}

function ProjectDialog(props: {
  project: RenderedProject;
  id: string;
  ref: HTMLDialogElement | ((element: HTMLDialogElement) => void);
}) {
  return (
    <DetailDialog
      ref={props.ref}
      id={props.id}
      title={props.project.name}
      metadata={projectMetadata(props.project)}
      icon={props.project.iconImage}>
      <Show when={props.project.coverImage}>
        {(cover) => (
          <img
            src={cover()}
            alt={`${props.project.name} 커버 이미지`}
            loading="lazy"
            decoding="async"
            class="aspect-video w-full rounded-[1.25rem] border border-line bg-surface object-cover"
          />
        )}
      </Show>
      <Show when={props.project.shortDescription || props.project.tags.length}>
        <div class="flex flex-col gap-4 text-lead max-sm:text-copy">
          <Show when={props.project.shortDescription}>{(html) => <RichText>{html()}</RichText>}</Show>
          <ProjectTags tags={props.project.tags} />
        </div>
      </Show>
      <Show when={props.project.description}>
        {(html) => (
          <div class="border-line border-t pt-6">
            <RichText>{html()}</RichText>
          </div>
        )}
      </Show>
    </DetailDialog>
  );
}

function ProjectCover(props: { project: RenderedProject; class: string }) {
  return (
    <div class={`aspect-video overflow-hidden rounded-[1.25rem] border border-line ${props.class}`}>
      <Show
        when={props.project.coverImage}
        fallback={
          <div
            aria-hidden="true"
            class="grid size-full select-none place-items-center px-6 text-center font-display text-heading text-muted">
            {props.project.name}
          </div>
        }>
        {(cover) => (
          <img
            src={cover()}
            alt=""
            loading="lazy"
            decoding="async"
            draggable={false}
            class="size-full object-cover motion-safe:group-hover:scale-[1.03] motion-safe:[transition:transform_var(--duration-slow)_var(--ease-out)]"
          />
        )}
      </Show>
    </div>
  );
}

function ProjectSummary(props: { project: RenderedProject }) {
  return (
    <Show when={props.project.shortDescription}>
      {(html) => (
        <div class="[&_a]:relative [&_a]:z-1 [&_strong]:underline [&_strong]:decoration-2 [&_strong]:decoration-accent [&_strong]:underline-offset-4">
          <RichText>{html()}</RichText>
        </div>
      )}
    </Show>
  );
}

function FeatureCard(props: { project: RenderedProject; index: number }) {
  let dialog!: HTMLDialogElement;
  const id = () => `project-${props.project.id}-dialog`;
  return (
    <li
      style={{ "--stack-index": props.index }}
      class="reveal-card relative stack:sticky stack:top-[calc(var(--stack-top)+var(--stack-index)*var(--stack-peek))] focus-within:z-1 print:break-inside-avoid">
      <article class="group relative grid h-full stack:origin-top stack:animate-stack-recede gap-5 rounded-card border border-line bg-surface p-3 [transition:border-color_var(--duration-base)] hover:border-muted lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center lg:gap-10 lg:py-6 lg:pr-6 lg:pl-10">
        <ProjectCover project={props.project} class="bg-canvas lg:order-last" />
        <div class="flex min-w-0 flex-col items-start gap-3 px-3 pb-3 lg:gap-4 lg:p-0 lg:text-lead">
          <div class="flex items-center gap-3">
            <EntryIcon src={props.project.iconImage} label={props.project.name} />
            <p class="meta-label">{projectMetadata(props.project)}</p>
          </div>
          <h3 class="break-anywhere break-keep font-display font-normal text-title">
            <button
              type="button"
              commandfor={id()}
              command="show-modal"
              onClick={() => showDialog(dialog)}
              aria-haspopup="dialog"
              class={`after:rounded-card ${cardButtonClass}`}>
              {props.project.name}
            </button>
          </h3>
          <ProjectSummary project={props.project} />
          <span
            aria-hidden="true"
            class="mt-1 inline-flex min-h-10 items-center gap-2 rounded-full bg-ink px-4 font-semibold text-canvas text-caption [transition:background-color_var(--duration-fast),color_var(--duration-fast)] group-focus-within:bg-accent group-focus-within:text-on-accent group-hover:bg-accent group-hover:text-on-accent print:hidden">
            자세히 보기
            <span class="font-text motion-safe:transition-transform motion-safe:group-hover:translate-x-1">→</span>
          </span>
        </div>
      </article>
      <ProjectDialog project={props.project} id={id()} ref={dialog} />
    </li>
  );
}

function ProjectCard(props: { project: RenderedProject }) {
  let dialog!: HTMLDialogElement;
  const id = () => `project-${props.project.id}-dialog`;
  return (
    <li
      class={`group reveal relative flex flex-col gap-3 rounded-card border border-line bg-surface p-3 pb-5 [transition:border-color_var(--duration-base)] hover:border-muted print:break-inside-avoid ${columnStaggerClass}`}>
      <ProjectCover project={props.project} class="bg-surface" />
      <div class="flex items-center gap-3 px-2">
        <EntryIcon src={props.project.iconImage} label={props.project.name} />
        <div class="flex min-w-0 flex-col gap-0.5">
          <h3 class="entry-title">
            <button
              type="button"
              commandfor={id()}
              command="show-modal"
              onClick={() => showDialog(dialog)}
              aria-haspopup="dialog"
              class={`after:rounded-card ${cardButtonClass}`}>
              {props.project.name}
            </button>
          </h3>
          <p class="meta-label">{projectMetadata(props.project)}</p>
        </div>
      </div>
      <div class="px-2 text-caption">
        <ProjectSummary project={props.project} />
      </div>
      <ProjectDialog project={props.project} id={id()} ref={dialog} />
    </li>
  );
}

export function ProjectsContent(props: { items: RenderedProject[] }) {
  const main = createMemo(() => props.items.filter((item) => !item.isSideProject));
  const side = createMemo(() => props.items.filter((item) => item.isSideProject));
  return (
    <>
      <Show when={main().length}>
        <ul
          role="list"
          style={{ "--stack-count": main().length }}
          class="view-timeline-stack grid stack:auto-rows-fr gap-6 stack:[view-timeline-inset:var(--stack-top)_0px] max-sm:gap-4">
          <For each={main()}>{(project, index) => <FeatureCard project={project} index={index()} />}</For>
        </ul>
      </Show>
      <Show when={side().length}>
        <GroupDisclosure label="사이드 프로젝트" count={side().length} class="mt-12 max-sm:mt-10">
          <ul role="list" class="grid grid-cols-3 gap-5 max-sm:grid-cols-1 max-sm:gap-4 max-lg:grid-cols-2">
            <For each={side()}>{(project) => <ProjectCard project={project} />}</For>
          </ul>
        </GroupDisclosure>
      </Show>
    </>
  );
}
