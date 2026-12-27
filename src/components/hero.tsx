import { createMemo, createSignal, For, onCleanup, onMount, Show } from "solid-js";
import { Picture } from "~/components/picture";
import { colorPair } from "~/lib/color";
import { profile } from "~/lib/profile";
import { stripStyles } from "~/lib/strips";
import { symbols } from "~/lib/symbols";
import type { SceneView } from "~/lib/views";
import styles from "./hero.module.css";

const openingDelay = 1100;
const openingStep = 620;

export function Hero(props: { scenes: SceneView[] }) {
  const [active, setActive] = createSignal<number | null>(null);
  const strips = createMemo(() => stripStyles(props.scenes.length, active(), 60));
  let timer: ReturnType<typeof setTimeout> | undefined;
  let hovered: number | null = null;

  function stopOpening() {
    clearTimeout(timer);
    timer = undefined;
  }

  function select(index: number | null) {
    stopOpening();
    setActive(index);
  }

  function hover(index: number | null) {
    hovered = index;
    if (!timer) setActive(index);
  }

  onMount(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || window.scrollY > 0) return;
    const step = (index: number) => {
      if (index === props.scenes.length) return select(hovered);
      setActive(index);
      timer = setTimeout(step, openingStep, index + 1);
    };
    timer = setTimeout(step, openingDelay, 0);
    const interrupt = () => {
      if (timer) select(hovered);
    };
    window.addEventListener("scroll", interrupt, { once: true, passive: true });
    onCleanup(() => {
      stopOpening();
      window.removeEventListener("scroll", interrupt);
    });
  });

  return (
    <header class={styles.hero} data-active={active() ?? undefined}>
      <div class={styles.copy}>
        <h1 class={styles.name}>
          {profile.name} <span>{profile.role}</span>
        </h1>
        <nav aria-label="만든 제품" class={styles.sentence}>
          <ol>
            <For each={props.scenes}>
              {(scene, index) => (
                <li>
                  <a
                    href={`#${scene.slug}`}
                    data-on={active() === index() || undefined}
                    onPointerEnter={(event) => event.pointerType === "mouse" && hover(index())}
                    onPointerLeave={(event) => event.pointerType === "mouse" && hover(null)}
                    onFocus={() => select(index())}
                    onBlur={() => select(null)}>
                    {scene.clause}
                  </a>
                </li>
              )}
            </For>
            <li>
              <a href="#about">{profile.closing}</a>
            </li>
          </ol>
        </nav>
        <p class={styles.contact}>
          <a href={`mailto:${profile.email}`}>{profile.email}</a>
          <For each={profile.links}>
            {(link) => (
              <a href={link.href} target="_blank" rel="noopener noreferrer">
                {link.label}
              </a>
            )}
          </For>
        </p>
      </div>
      <div
        class={styles.bars}
        aria-hidden="true"
        style={{ "--count": props.scenes.length }}
        onPointerLeave={(event) => event.pointerType === "mouse" && hover(null)}>
        <For each={props.scenes}>
          {(scene, index) => (
            <a
              href={`#${scene.slug}`}
              tabindex={-1}
              class={styles.bar}
              data-scene={scene.slug}
              data-on={active() === index() || undefined}
              style={{ ...colorPair(scene.color), ...strips()[index()], "--index": index() }}
              onPointerMove={(event) => event.pointerType === "mouse" && hover(index())}>
              <Bar scene={scene} />
            </a>
          )}
        </For>
      </div>
    </header>
  );
}

function Bar(props: { scene: SceneView }) {
  const capture = () => props.scene.captures.find((item) => item.device === "phone") ?? props.scene.captures[0];
  return (
    <>
      <div class={styles.symbol}>
        <Show when={symbols.get(props.scene.slug)} fallback={props.scene.name.slice(0, 1)}>
          {(src) => <img src={src()} alt="" />}
        </Show>
      </div>
      <Show when={capture()}>
        {(current) => (
          <div class={styles.device} data-device={current().device}>
            <Picture source={current()} alt="" sizes="(min-width: 56rem) 21rem, 11rem" eager class={styles.screen} />
          </div>
        )}
      </Show>
    </>
  );
}
