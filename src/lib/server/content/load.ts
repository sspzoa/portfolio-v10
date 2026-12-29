import "server-only";
import { getRequestEvent } from "solid-js/web";
import { type Content, contentSchema } from "~/lib/content/schemas";
import snapshot from "~/lib/server/content/snapshot.json";
import { contentLoaders } from "~/lib/server/content/sources";
import { EnvironmentError } from "~/lib/server/env";
import { NotionPayloadError, NotionRequestError } from "~/lib/server/notion/errors";

interface ContentState {
  content: Content;
  stale: (keyof Content)[];
}

const freshFor = 60_000;
const retryAfter = 10_000;
const deadline = 4_000;
const sections = Object.keys(contentLoaders) as (keyof Content)[];
const bundled = contentSchema.parse(snapshot);

let cached: (ContentState & { expires: number }) | undefined;
let pending: Promise<ContentState> | undefined;

function describeFailure(error: unknown) {
  if (error instanceof NotionRequestError) {
    const timedOut = error.cause instanceof Error && ["AbortError", "TimeoutError"].includes(error.cause.name);
    return {
      kind: "notion-request",
      status: error.status,
      cause: error.status !== null ? "http" : timedOut ? "timeout" : "network",
    };
  }
  if (error instanceof EnvironmentError) return { kind: "environment" };
  if (error instanceof NotionPayloadError) return { kind: "notion-payload" };
  return { kind: "unexpected" };
}

async function refresh(): Promise<ContentState> {
  const content = { ...(cached?.content ?? bundled) };
  async function loadSection<Key extends keyof Content>(section: Key) {
    try {
      content[section] = await contentLoaders[section]();
      return null;
    } catch (error) {
      console.error("Content section failed", { section, ...describeFailure(error) });
      return section;
    }
  }
  const results = await Promise.all(sections.map(loadSection));
  const stale = results.filter((section) => section !== null);
  cached = { content, stale, expires: Date.now() + (stale.length ? retryAfter : freshFor) };
  return cached;
}

function refreshWithDeadline(): Promise<ContentState> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const fallback = new Promise<ContentState>((resolve) => {
    timer = setTimeout(() => resolve({ content: cached?.content ?? bundled, stale: sections }), deadline);
  });
  const state = refresh().finally(() => {
    clearTimeout(timer);
    pending = undefined;
  });
  return Promise.race([state, fallback]);
}

export async function getContent(): Promise<ContentState> {
  let state: ContentState;
  if (cached && cached.expires > Date.now()) {
    state = cached;
  } else {
    pending ??= refreshWithDeadline();
    state = await pending;
  }
  const event = getRequestEvent();
  if (event && state.stale.length) event.locals.stale = true;
  return state;
}
