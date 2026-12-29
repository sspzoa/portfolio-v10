import { query } from "@solidjs/router";
import { getContent } from "~/lib/server/content/load";
import { createHomeView, createWorkView } from "~/lib/server/views";

export const getHome = query(async () => {
  "use server";
  const { content } = await getContent();
  return createHomeView(content);
}, "home");

export const getWork = query(async (slug: string) => {
  "use server";
  const { content } = await getContent();
  return createWorkView(content, slug);
}, "work");
