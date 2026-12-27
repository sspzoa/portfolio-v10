import "server-only";
import { type Content, contentSchema } from "~/lib/content/schemas";
import snapshot from "~/lib/server/content/snapshot.json";
import { contentLoaders } from "~/lib/server/content/sources";
import { EnvironmentError } from "~/lib/server/env";
import { NotionPayloadError, NotionRequestError } from "~/lib/server/notion/errors";

export interface ContentState {
  content: Content;
  stale: (keyof Content)[];
}

const freshFor = 60_000;
const retryAfter = 10_000;
const deadline = 4_000;
const sections = Object.keys(contentLoaders) as (keyof Content)[];
const bundled = contentSchema.parse(snapshot);

let cached: (ContentState & { expires: number }) | undefined;
let pending: { state: Promise<ContentState>; startedAt: number } | undefined;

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
  const results = await Promise.allSettled(sections.map((section) => contentLoaders[section]()));
  const loaded: Partial<Record<keyof Content, unknown>> = {};
  const stale: (keyof Content)[] = [];
  results.forEach((result, index) => {
    const section = sections[index];
    if (result.status === "fulfilled") {
      loaded[section] = result.value;
      return;
    }
    stale.push(section);
    console.error("Content section failed", { section, ...describeFailure(result.reason) });
  });
  cached = {
    content: { ...(cached?.content ?? bundled), ...loaded } as Content,
    stale,
    expires: Date.now() + (stale.length ? retryAfter : freshFor),
  };
  return cached;
}

export async function getContent(): Promise<ContentState> {
  if (cached && cached.expires > Date.now()) return cached;
  pending ??= {
    state: refresh().finally(() => {
      pending = undefined;
    }),
    startedAt: Date.now(),
  };
  const { state, startedAt } = pending;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const fallback = new Promise<ContentState>((resolve) => {
    timer = setTimeout(
      () => resolve({ content: cached?.content ?? bundled, stale: sections }),
      Math.max(0, startedAt + deadline - Date.now()),
    );
  });
  const result = await Promise.race([state, fallback]);
  clearTimeout(timer);
  return result;
}
