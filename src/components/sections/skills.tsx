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
    <div class="grid grid-cols-2 gap-4 max-sm:grid-cols-1">
      <For each={groups()}>
        {(group) => (
          <div class="reveal-card rounded-card bg-surface p-6 max-sm:p-5 print:break-inside-avoid sm:even:story:[animation-range:entry_3rem_entry_21rem]">
            <h3 class="font-normal font-pixel text-heading text-ink">{group.name}</h3>
            <ul role="list" class="mt-4 flex flex-wrap gap-2">
              <For each={group.skills}>
                {(skill) => (
                  <li class="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-line bg-canvas px-3 text-caption">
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
