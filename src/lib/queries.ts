import { query } from "@solidjs/router";
import { getRequestEvent } from "solid-js/web";

async function readContent() {
  const { getContent } = await import("~/lib/server/content/load");
  const { content, stale } = await getContent();
  const event = getRequestEvent();
  if (event && stale.length) event.locals.stale = true;
  return content;
}

export const getHome = query(async () => {
  "use server";
  const { createHomeView } = await import("~/lib/server/views");
  return createHomeView(await readContent());
}, "home");

export const getWork = query(async (slug: string) => {
  "use server";
  const { createWorkView } = await import("~/lib/server/views");
  return createWorkView(await readContent(), slug);
}, "work");
