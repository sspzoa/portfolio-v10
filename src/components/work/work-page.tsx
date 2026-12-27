import { For, type JSX, Show } from "solid-js";
import { Picture } from "~/components/picture";
import { RichText } from "~/components/rich-text";
import { SiteFooter } from "~/components/site-footer";
import { colorPair } from "~/lib/color";
import { profile } from "~/lib/profile";
import { captureTransition, workPath } from "~/lib/seo";
import type { Capture, RenderedHtml, WorkView } from "~/lib/views";
import styles from "./work-page.module.css";

const captureSizes: Record<Capture["device"], string> = {
  phone: "(min-width: 56rem) 22rem, 70vw",
  tablet: "(min-width: 56rem) 36rem, 90vw",
  desktop: "(min-width: 90rem) 84rem, 100vw",
  image: "(min-width: 56rem) 50rem, 100vw",
};

export function WorkPage(props: { work: WorkView }) {
  const facts = () =>
    [
      { label: "기간", value: props.work.period },
      { label: "인원", value: props.work.team },
      { label: "맡은 일", value: props.work.role },
      { label: "기술", value: props.work.stack.join(", ") || null },
    ].filter((fact): fact is { label: string; value: string } => fact.value !== null);

  return (
    <div style={colorPair(props.work.color)}>
      <header class={styles.header} data-work={props.work.slug}>
        <div class={styles.inner}>
          <p class={styles.home}>
            <a href="/">{profile.name}</a>
          </p>
          <div class={styles.title}>
            <Show when={props.work.clause}>{(clause) => <p class={styles.clause}>{clause()}</p>}</Show>
            <h1>{props.work.name}</h1>
            <p class={styles.summary}>{props.work.summary}</p>
          </div>
        </div>
        <Gallery slug={props.work.slug} captures={props.work.captures} />
      </header>
      <main class={styles.main}>
        <div class={styles.aside}>
          <dl>
            <For each={facts()}>
              {(fact) => (
                <div>
                  <dt>{fact.label}</dt>
                  <dd>{fact.value}</dd>
                </div>
              )}
            </For>
            <Show when={props.work.links.length}>
              <div>
                <dt>링크</dt>
                <dd>
                  <ul>
                    <For each={props.work.links}>
                      {(link) => (
                        <li>
                          <Show when={link.href} fallback={link.label}>
                            {(href) => (
                              <a href={href()} target="_blank" rel="noopener noreferrer">
                                {link.label}
                              </a>
                            )}
                          </Show>
                        </li>
                      )}
                    </For>
                  </ul>
                </dd>
              </div>
            </Show>
            <Show when={props.work.awards.length}>
              <div>
                <dt>받은 상</dt>
                <dd>
                  <ul>
                    <For each={props.work.awards}>
                      {(award) => (
                        <li>
                          {award.name}
                          <Show when={award.tier}>{(tier) => <small>{tier()}</small>}</Show>
                        </li>
                      )}
                    </For>
                  </ul>
                </dd>
              </div>
            </Show>
          </dl>
        </div>
        <div class={styles.story}>
          <Show when={props.work.facts.length}>
            <dl class={styles.numbers}>
              <For each={props.work.facts}>
                {(fact) => (
                  <div>
                    <dt>{fact.label}</dt>
                    <dd>{fact.value}</dd>
                  </div>
                )}
              </For>
            </dl>
            <Show when={props.work.factsNote}>{(note) => <p class={styles.note}>{note()}</p>}</Show>
          </Show>
          <Chapter title="왜 만들었나" html={props.work.problem} />
          <Chapter title="무엇을 어떻게 했나" html={props.work.work} />
          <Chapter title="그래서 어떻게 됐나" html={props.work.outcome} />
        </div>
      </main>
      <Next work={props.work} />
      <SiteFooter />
    </div>
  );
}

function Gallery(props: { slug: string; captures: Capture[] }) {
  return (
    <Show when={props.captures.length}>
      <section
        aria-label={`제품 화면 ${props.captures.length}장`}
        tabindex={props.captures.length > 1 ? 0 : undefined}
        class={styles.gallery}
        data-count={props.captures.length}>
        <For each={props.captures}>
          {(capture, index) => (
            <figure class={styles.capture} data-device={capture.device}>
              <div class={styles.frame}>
                <Picture
                  source={capture}
                  alt=""
                  sizes={captureSizes[capture.device]}
                  eager={index() === 0}
                  transitionName={captureTransition(props.slug, capture.name)}
                />
              </div>
              <figcaption>{capture.caption}</figcaption>
            </figure>
          )}
        </For>
      </section>
    </Show>
  );
}

function Chapter(props: { title: string; html: RenderedHtml | null }): JSX.Element {
  return (
    <Show when={props.html}>
      {(html) => (
        <section class={styles.chapter}>
          <h2>{props.title}</h2>
          <RichText html={html()} />
        </section>
      )}
    </Show>
  );
}

function Next(props: { work: WorkView }) {
  return (
    <nav aria-label="다음 작업" class={styles.following}>
      <a href={workPath(props.work.next.slug)} class={styles.next} style={colorPair(props.work.next.color)}>
        <span class={styles.inner}>
          <small>다음 작업</small>
          <strong>{props.work.next.name}</strong>
          <span>{props.work.next.summary}</span>
        </span>
      </a>
    </nav>
  );
}
