import "server-only";
import { paymentCounts, splitProjects } from "~/lib/content/projects";
import type { Activity, Award, Certificate, Content, Fact, Place, Project, Skill } from "~/lib/content/schemas";
import { formatMonth, formatPeriod } from "~/lib/dates";
import mediaManifest from "~/lib/media/manifest.json";
import { needsExtendedFonts } from "~/lib/server/fonts";
import { renderMarkdown } from "~/lib/server/markdown";
import { socialCard } from "~/lib/server/social";
import type {
  AwardView,
  Capture,
  HomeView,
  PictureSource,
  PlaceGroup,
  PlaceView,
  RecordView,
  WorkView,
} from "~/lib/views";

const media = mediaManifest as {
  captures: Record<string, Capture[] | undefined>;
  awards: Record<string, PictureSource | undefined>;
  awardDocuments: Record<string, PictureSource | undefined>;
  social: Record<string, string | undefined>;
};

function projectDetails(project: Project, target: "scene" | "work"): Fact[] {
  const details: Fact[] = [];
  const period = formatPeriod(project.start, project.end);
  if (period) details.push({ label: "기간", value: period });
  if (project.teamSize !== null) details.push({ label: "인원", value: `${project.teamSize}명` });
  if (project.role) details.push({ label: "맡은 일", value: project.role });
  if (target === "scene") details.push(...project.facts);
  else if (project.stack.length) details.push({ label: "기술", value: project.stack.join(", ") });
  return details;
}

function summarizeAwards(awards: Award[] = []): string | null {
  const tiers = awards.map((award) => award.tier ?? award.name);
  const lead = tiers.find((tier) => tier.includes("장관상")) ?? tiers[0];
  if (!lead) return null;
  return tiers.length > 1 ? `${lead} 외 ${tiers.length - 1}개` : lead;
}

function viewAward(award: Award, project: Project | undefined): AwardView {
  return {
    id: award.id,
    name: award.name,
    tier: award.tier,
    date: formatMonth(award.date),
    project: project ? { slug: project.slug, name: project.name } : null,
    photo: media.awards[award.id] ?? null,
    document: media.awardDocuments[award.id] ?? null,
  };
}

function preview({ slug, name, summary, color }: Project) {
  return { slug, name, summary, color };
}

function viewPlaces(places: Place[], group: PlaceGroup): PlaceView[] {
  const rows: PlaceView[] = [];
  for (const { name, role, start, end, description } of places) {
    if (!start) continue;
    rows.push({
      group,
      name,
      role,
      start,
      end,
      period: formatPeriod(start, end) ?? "",
      description: description ? renderMarkdown(description) : null,
    });
  }
  return rows;
}

function viewActivity(activity: Activity): RecordView {
  return {
    name: activity.name,
    note: activity.hosts.join(", ") || null,
    date: formatMonth(activity.start),
  };
}

function viewCertificate(certificate: Certificate): RecordView {
  return {
    name: certificate.name,
    note: certificate.institution,
    date: formatMonth(certificate.date),
  };
}

const skillOrder = ["Web", "Mobile", "Backend", "Database", "DevOps", "Observability", "Analytics", "Tools"];

function rankSkill(category: string): number {
  const rank = skillOrder.indexOf(category);
  return rank === -1 ? skillOrder.length : rank;
}

function groupSkills(skills: Skill[]) {
  return Array.from(
    Map.groupBy(skills, (skill) => skill.category),
    ([name, skills]) => ({
      name,
      main: skills.filter((skill) => skill.isMain).map((skill) => skill.name),
      other: skills.filter((skill) => !skill.isMain).map((skill) => skill.name),
    }),
  ).sort((a, b) => rankSkill(a.name) - rankSkill(b.name));
}

export function createHomeView(content: Content): HomeView {
  const { projects, awards, activities, certificates } = content;
  const { scenes, others } = splitProjects(projects);
  const projectsById = new Map(projects.map((project) => [project.id, project]));
  const awardsByProject = Map.groupBy(awards, (award) => award.projectId);
  const view = {
    socialImage: socialCard(scenes).url,
    scenes: scenes.map((project) => ({
      slug: project.slug,
      name: project.name,
      clause: project.scene,
      color: project.color,
      intro: project.intro ?? project.summary,
      details: projectDetails(project, "scene"),
      factsNote: project.factsNote,
      payments: paymentCounts(project),
      award: summarizeAwards(awardsByProject.get(project.id)),
      captures: media.captures[project.slug] ?? [],
    })),
    works: others.map((project) => ({
      ...preview(project),
      period: formatPeriod(project.start, project.end),
      award: summarizeAwards(awardsByProject.get(project.id)),
      capture: media.captures[project.slug]?.[0] ?? null,
    })),
    about: renderMarkdown(content.about),
    practices: content.practices.map(({ clause, body }) => ({ clause, body })),
    places: [
      ...viewPlaces(content.careers, "일"),
      ...viewPlaces(content.teams, "팀"),
      ...viewPlaces(content.schools, "학교"),
    ],
    awards: awards.map((award) => viewAward(award, award.projectId ? projectsById.get(award.projectId) : undefined)),
    talks: activities.filter((activity) => activity.role === "연사").map(viewActivity),
    events: activities.filter((activity) => ["전시", "참가"].includes(activity.role)).map(viewActivity),
    skills: groupSkills(content.skills),
    certificates: {
      main: certificates.filter((certificate) => certificate.isMain).map(viewCertificate),
      other: certificates.filter((certificate) => !certificate.isMain).map(viewCertificate),
    },
  };
  const sentence = [...view.scenes, ...view.practices].map((item) => item.clause).join("");
  return { ...view, extendedFonts: needsExtendedFonts(sentence, JSON.stringify(view)) };
}

export function createWorkView(content: Content, slug: string): WorkView | null {
  const { scenes, others } = splitProjects(content.projects);
  const ordered = [...scenes, ...others];
  const index = ordered.findIndex((project) => project.slug === slug);
  if (index === -1) return null;
  const project = ordered[index];
  const view = {
    ...preview(project),
    clause: project.scene,
    details: projectDetails(project, "work"),
    links: project.links,
    facts: project.facts,
    factsNote: project.factsNote,
    problem: project.problem ? renderMarkdown(project.problem) : null,
    work: project.work ? renderMarkdown(project.work) : null,
    outcome: project.outcome ? renderMarkdown(project.outcome) : null,
    awards: content.awards.filter((award) => award.projectId === project.id).map(({ name, tier }) => ({ name, tier })),
    captures: media.captures[project.slug] ?? [],
    socialImage: media.social[project.slug] ?? socialCard([project], project).url,
    next: preview(ordered[(index + 1) % ordered.length]),
  };
  return { ...view, extendedFonts: needsExtendedFonts(view.clause ?? "", JSON.stringify(view)) };
}
