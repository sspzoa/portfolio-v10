import { createMemo, For, type JSX, Match, Show, Switch } from "solid-js";
import { Picture } from "~/components/picture";
import { colorPair } from "~/lib/color";
import { captureTransition, workPath } from "~/lib/seo";
import type { Capture, SceneView } from "~/lib/views";
import { LiveMenu } from "./live-menu";
import { PaymentField } from "./payment-field";
import styles from "./scenes.module.css";
import { SpokenTable } from "./spoken-table";

const features = new Set(["dimipay-v2", "bap-net", "horang"]);

function arrange(scenes: SceneView[]): SceneView[][] {
  const rows: SceneView[][] = [];
  for (const scene of scenes) {
    const row = rows.at(-1);
    if (row && !features.has(scene.slug) && !features.has(row[0].slug)) row.push(scene);
    else rows.push([scene]);
  }
  return rows;
}

function findCapture(scene: SceneView, device: Capture["device"]) {
  return scene.captures.find((capture) => capture.device === device);
}

function readCount(scene: SceneView, label: string): number {
  const value = scene.facts.find((fact) => fact.label === label)?.value ?? "";
  return Number(value.replace(/\D/g, ""));
}

export function Scenes(props: { scenes: SceneView[] }) {
  const rows = createMemo(() => arrange(props.scenes));
  return (
    <For each={rows()}>
      {(row) => (
        <Show when={features.has(row[0].slug)} fallback={<PanelRow scenes={row} />}>
          <FeatureScene scene={row[0]} />
        </Show>
      )}
    </For>
  );
}

function SceneHeading(props: { scene: SceneView; class?: string }) {
  return (
    <h2 id={`${props.scene.slug}-title`} class={props.class}>
      {props.scene.clause}
      <span class="visually-hidden"> {props.scene.name}</span>
    </h2>
  );
}

function SceneDetails(props: { scene: SceneView }) {
  const rows = () =>
    [
      { label: "기간", value: props.scene.period },
      { label: "인원", value: props.scene.team },
      { label: "맡은 일", value: props.scene.role },
      ...props.scene.facts,
    ].filter((row): row is { label: string; value: string } => row.value !== null);
  return (
    <div class={styles.details}>
      <h3>{props.scene.name}</h3>
      <p class={styles.intro}>{props.scene.intro}</p>
      <dl class={styles.facts}>
        <For each={rows()}>
          {(row) => (
            <div>
              <dt>{row.label}</dt>
              <dd>{row.value}</dd>
            </div>
          )}
        </For>
      </dl>
      <Show when={props.scene.factsNote}>{(note) => <p class={styles.note}>{note()}</p>}</Show>
      <WorkLink scene={props.scene} />
    </div>
  );
}

function WorkLink(props: { scene: SceneView }) {
  return (
    <a href={workPath(props.scene.slug)} class={styles.link}>
      {props.scene.name} 작업 기록
    </a>
  );
}

function Device(props: { scene: SceneView; capture: Capture | undefined; sizes: string; class: string }) {
  return (
    <Show when={props.capture}>
      {(capture) => (
        <div class={`${styles.device} ${props.class}`} data-device={capture().device}>
          <Picture
            source={capture()}
            alt={capture().caption}
            sizes={props.sizes}
            transitionName={captureTransition(props.scene.slug, capture().name)}
          />
        </div>
      )}
    </Show>
  );
}

function FeatureScene(props: { scene: SceneView }) {
  return (
    <section
      id={props.scene.slug}
      aria-labelledby={`${props.scene.slug}-title`}
      class={styles.feature}
      data-scene={props.scene.slug}
      style={colorPair(props.scene.color)}>
      <div class={styles.stage}>
        <SceneHeading scene={props.scene} class={styles.clause} />
        <SceneDetails scene={props.scene} />
        <div class={styles.visual}>
          <Switch>
            <Match when={props.scene.slug === "dimipay-v2"}>
              <Device
                scene={props.scene}
                capture={findCapture(props.scene, "tablet")}
                sizes="(min-width: 56rem) 36rem, 78vw"
                class={styles.kiosk}
              />
              <Device
                scene={props.scene}
                capture={findCapture(props.scene, "phone")}
                sizes="(min-width: 56rem) 16rem, 40vw"
                class={styles.payer}
              />
            </Match>
            <Match when={props.scene.slug === "bap-net"}>
              <LiveMenu captures={props.scene.captures} />
            </Match>
            <Match when={props.scene.slug === "horang"}>
              <For each={props.scene.captures}>
                {(capture, index) => (
                  <Device
                    scene={props.scene}
                    capture={capture}
                    sizes="(min-width: 56rem) 64vw, 100vw"
                    class={index() === 0 ? styles.chat : styles.grading}
                  />
                )}
              </For>
            </Match>
          </Switch>
        </div>
      </div>
      <Show when={props.scene.slug === "dimipay-v2" && readCount(props.scene, "결제")}>
        {(total) => <PaymentField total={total()} highlighted={readCount(props.scene, "얼굴 인식 결제")} />}
      </Show>
    </section>
  );
}

function PanelRow(props: { scenes: SceneView[] }): JSX.Element {
  return (
    <div class={styles.panels} style={{ "--panels": props.scenes.length }}>
      <For each={props.scenes}>
        {(scene) => (
          <section
            id={scene.slug}
            aria-labelledby={`${scene.slug}-title`}
            class={styles.panel}
            style={colorPair(scene.color)}>
            <SceneHeading scene={scene} class={styles.panelClause} />
            <p class={styles.panelIntro}>{scene.intro}</p>
            <p class={styles.panelMeta}>
              <WorkLink scene={scene} />
              <Show when={scene.award}>{(award) => <span>{award()}</span>}</Show>
            </p>
            <div class={styles.panelVisual}>
              <Show when={scene.slug !== "bapsang"} fallback={<SpokenTable />}>
                <Device
                  scene={scene}
                  capture={findCapture(scene, "phone") ?? scene.captures[0]}
                  sizes="(min-width: 56rem) 20rem, 72vw"
                  class={styles.panelDevice}
                />
              </Show>
            </div>
          </section>
        )}
      </For>
    </div>
  );
}
