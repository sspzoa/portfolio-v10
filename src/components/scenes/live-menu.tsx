import { createResource, createSignal, For, onCleanup, onMount, Show } from "solid-js";
import { Picture } from "~/components/picture";
import { loadExtendedFonts } from "~/lib/extended-fonts";
import type { CafeteriaMenu, MenuResponse } from "~/lib/menu";
import type { Capture } from "~/lib/views";
import styles from "./live-menu.module.css";

const dayFormatter = new Intl.DateTimeFormat("ko-KR", {
  month: "long",
  day: "numeric",
  weekday: "long",
  timeZone: "UTC",
});

async function fetchMenus(): Promise<CafeteriaMenu[]> {
  const response = await fetch("/api/menu");
  if (!response.ok) return [];
  const menu: MenuResponse = await response.json();
  if (menu.extendedFonts) loadExtendedFonts();
  return menu.cafeterias;
}

export function LiveMenu(props: { captures: Capture[] }) {
  let root!: HTMLDivElement;
  const [near, setNear] = createSignal(false);
  const [menus] = createResource(near, () => fetchMenus().catch(() => []));
  const [selected, setSelected] = createSignal(0);
  const menu = () => (menus.state === "ready" ? menus()?.[selected()] : undefined);

  onMount(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        setNear(true);
      },
      { rootMargin: "1600px" },
    );
    observer.observe(root);
    onCleanup(() => observer.disconnect());
  });

  return (
    <div ref={root} class={styles.live}>
      <Show when={menu()} fallback={<StillMenu captures={props.captures} />}>
        {(current) => (
          <>
            <div class={styles.bar}>
              <fieldset class={styles.places}>
                <legend class="visually-hidden">식당</legend>
                <For each={menus()}>
                  {(item, index) => (
                    <button type="button" aria-pressed={selected() === index()} onClick={() => setSelected(index())}>
                      {item.name}
                    </button>
                  )}
                </For>
              </fieldset>
              <p>{dayFormatter.format(new Date(`${current().date}T00:00:00Z`))}</p>
            </div>
            <section
              aria-label={`${current().name} 식단`}
              tabindex="0"
              class={styles.meals}
              style={{ "--meals": current().meals.length }}>
              <For each={current().meals}>
                {(meal) => (
                  <section class={styles.meal}>
                    <h4>
                      {meal.title}
                      <Show when={meal.kcal}>
                        <span>{meal.kcal} kcal</span>
                      </Show>
                    </h4>
                    <For each={meal.groups}>
                      {(group) => (
                        <>
                          <Show when={group.label}>
                            <h5>{group.label}</h5>
                          </Show>
                          <ul>
                            <For each={group.items}>{(item) => <li>{item}</li>}</For>
                          </ul>
                        </>
                      )}
                    </For>
                  </section>
                )}
              </For>
            </section>
            <p class={styles.note}>캡처가 아니라 밥.net의 공개 API에서 가져온 실제 식단입니다.</p>
          </>
        )}
      </Show>
    </div>
  );
}

function StillMenu(props: { captures: Capture[] }) {
  return (
    <For each={props.captures}>
      {(capture) => (
        <div class={styles.still} data-device={capture.device}>
          <Picture
            source={capture}
            alt={capture.caption}
            sizes={capture.device === "phone" ? "22rem" : "(min-width: 56rem) 62vw, 100vw"}
          />
        </div>
      )}
    </For>
  );
}
