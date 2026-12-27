import { getContent } from "~/lib/server/content/load";

export async function GET() {
  const { content, stale } = await getContent();
  return Response.json(content, { headers: { "X-Content-Stale": stale.join(",") || "none" } });
}
