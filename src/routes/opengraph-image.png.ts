import type { APIEvent } from "@solidjs/start/server";
import { splitProjects } from "~/lib/content/projects";
import { getContent } from "~/lib/server/content/load";
import { socialCard } from "~/lib/server/social";

export async function GET({ request }: APIEvent) {
  const { searchParams } = new URL(request.url);
  const { content } = await getContent();
  const slug = searchParams.get("work");
  const work = content.projects.find((project) => project.slug === slug);
  if (slug !== null && !work) return new Response(null, { status: 404 });
  const card = socialCard(work ? [work] : splitProjects(content.projects).scenes, work);
  const { renderCard } = await import("~/lib/server/og-image");
  return new Response(await renderCard(card), { headers: { "Content-Type": "image/png" } });
}
