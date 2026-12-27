import { siteUrl, workPath } from "~/lib/seo";
import { getContent } from "~/lib/server/content/load";

export async function GET() {
  const { content } = await getContent();
  const paths = ["/", ...content.projects.map((project) => workPath(project.slug))];
  const urls = paths.map((path) => `<url><loc>${siteUrl}${path}</loc></url>`).join("");
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`,
    { headers: { "Content-Type": "application/xml; charset=utf-8" } },
  );
}
