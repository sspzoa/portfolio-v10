import type { APIEvent } from "@solidjs/start/server";
import { getContent } from "~/lib/server/content/load";
import { socialCard } from "~/lib/server/social";
import { listScenes } from "~/lib/server/views";

export async function GET({ request, locals }: APIEvent) {
  const { searchParams } = new URL(request.url);
  const { content, stale } = await getContent();
  if (stale.length) locals.stale = true;
  const slug = searchParams.get("work");
  const work = content.projects.find((project) => project.slug === slug);
  if (slug !== null && !work) return new Response(null, { status: 404 });
  const card = socialCard(work ? [work] : listScenes(content.projects), work);
  const { renderCard } = await import("~/lib/server/og-image");
  return new Response(await renderCard(card), { headers: { "Content-Type": "image/png" } });
}
