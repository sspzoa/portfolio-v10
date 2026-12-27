import "server-only";
import { createHash } from "node:crypto";
import type { Project } from "~/lib/content/schemas";
import { profile } from "~/lib/profile";
import { symbols } from "~/lib/symbols";

export function socialCard(projects: Project[], work?: Project) {
  const lines = work ? [work.name, work.summary] : [...projects.map((project) => project.scene ?? ""), profile.closing];
  const bars = projects.map(({ slug, color, name }) => ({
    color,
    symbol: symbols.get(slug),
    initial: name.slice(0, 1),
  }));
  const card = { lines, bars, work: !!work, byline: `${profile.name}   ${profile.role}` };
  const version = createHash("sha256").update(JSON.stringify(card)).digest("hex").slice(0, 16);
  const url = `/opengraph-image.png?v=${version}${work ? `&work=${work.slug}` : ""}`;
  return { ...card, url };
}
