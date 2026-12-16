import { createMemo, For, Show } from "solid-js";
import { EntryIcon } from "~/components/entry";
import type { Skill } from "~/lib/portfolio/schemas";

export function SkillsContent(props: { items: Skill[] }) {
  const groups = createMemo(() => {
    const categories = new Map<string, Skill[]>();
    for (const skill of props.items) {
      const category = skill.category || "기타";
      categories.set(category, [...(categories.get(category) ?? []), skill]);
    }
    return Array.from(categories, ([name, skills]) => ({
      name,
      skills: skills.sort((a, b) => Number(b.isMain) - Number(a.isMain)),
    }));
  });
  return (
    <div class="grid grid-cols-2 gap-4 max-sm:grid-cols-1 max-sm:gap-3">
      <For each={groups()}>
        {(group) => (
          <div class="reveal-card min-w-0 rounded-card border border-line bg-surface p-5 max-sm:p-4 print:break-inside-avoid sm:even:story:[animation-range:entry_3rem_entry_21rem]">
            <h3 class="font-normal font-pixel text-heading text-ink">{group.name}</h3>
            <ul role="list" class="mt-3 flex flex-wrap items-center gap-1.5">
              <For each={group.skills}>
                {(skill) => (
                  <li
                    class={`inline-flex max-w-full items-center rounded-full text-caption [overflow-wrap:anywhere] ${skill.isMain ? "min-h-9 gap-1.5 border border-line bg-canvas px-3" : "min-h-8 px-1.5"}`}>
                    <Show when={skill.isMain} fallback={<span class="text-secondary">{skill.name}</span>}>
                      <Show when={skill.icon}>
                        {(icon) => <EntryIcon src={icon()} label={skill.name} variant="skill" />}
                      </Show>
                      <strong class="font-semibold">{skill.name}</strong>
                    </Show>
                  </li>
                )}
              </For>
            </ul>
          </div>
        )}
      </For>
    </div>
  );
}
