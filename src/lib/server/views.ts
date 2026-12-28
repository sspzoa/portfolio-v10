import "server-only";
import type { Activity, Award, Certificate, Content, Place, Project } from "~/lib/content/schemas";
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
  WorkSummary,
  WorkView,
} from "~/lib/views";

const media = mediaManifest as {
  captures: Record<string, Capture[] | undefined>;
  awards: Record<string, PictureSource | undefined>;
  awardDocuments: Record<string, PictureSource | undefined>;
  social: Record<string, string | undefined>;
};

type SceneProject = Project & { scene: string };

function isScene(project: Project): project is SceneProject {
  return project.scene !== null;
}

export function listScenes(projects: Project[]): SceneProject[] {
  return projects.filter(isScene).sort((a, b) => (a.sceneOrder ?? 99) - (b.sceneOrder ?? 99));
}

function listProjects(projects: Project[]): Project[] {
  return [...listScenes(projects), ...projects.filter((project) => !isScene(project))];
}

function formatTeam(size: number | null): string | null {
  return size === null ? null : `${size}명`;
}

function awardsOf(project: Project, awards: Award[]): Award[] {
  return awards.filter((award) => award.projectId === project.id);
}

function summarizeAwards(awards: Award[]): string | null {
  const tiers = awards.map((award) => award.tier ?? award.name);
  const lead = tiers.find((tier) => tier.includes("장관상")) ?? tiers[0];
  if (!lead) return null;
  return tiers.length > 1 ? `${lead} 외 ${tiers.length - 1}개` : lead;
}

function viewAward(award: Award, projects: Project[]): AwardView {
  const project = projects.find((item) => item.id === award.projectId);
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

function summarize(project: Project, awards: Award[]): WorkSummary {
  return {
    slug: project.slug,
    name: project.name,
    summary: project.summary,
    color: project.color,
    period: formatPeriod(project.start, project.end),
    award: summarizeAwards(awardsOf(project, awards)),
    capture: media.captures[project.slug]?.[0] ?? null,
  };
}

function viewPlaces(places: Place[], group: PlaceGroup): PlaceView[] {
  return places.flatMap((place) =>
    place.start
      ? [
          {
            id: place.id,
            group,
            name: place.name,
            role: place.role,
            start: place.start,
            end: place.end,
            period: formatPeriod(place.start, place.end) ?? "",
            description: place.description ? renderMarkdown(place.description) : null,
          },
        ]
      : [],
  );
}

function viewActivity(activity: Activity): RecordView {
  return {
    id: activity.id,
    name: activity.name,
    note: activity.hosts.join(", ") || null,
    date: formatMonth(activity.start),
  };
}

function viewCertificate(certificate: Certificate): RecordView {
  return {
    id: certificate.id,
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

function groupSkills(content: Content) {
  return Array.from(
    Map.groupBy(content.skills, (skill) => skill.category),
    ([name, skills]) => ({
      name,
      main: skills.filter((skill) => skill.isMain).map((skill) => skill.name),
      other: skills.filter((skill) => !skill.isMain).map((skill) => skill.name),
    }),
  ).sort((a, b) => rankSkill(a.name) - rankSkill(b.name));
}

export function createHomeView(content: Content): HomeView {
  const { projects, awards, activities, certificates } = content;
  const scenes = listScenes(projects);
  const view = {
    socialImage: socialCard(scenes).url,
    scenes: scenes.map((project) => ({
      slug: project.slug,
      name: project.name,
      clause: project.scene,
      color: project.color,
      intro: project.intro ?? project.summary,
      role: project.role,
      team: formatTeam(project.teamSize),
      period: formatPeriod(project.start, project.end),
      facts: project.facts,
      factsNote: project.factsNote,
      award: summarizeAwards(awardsOf(project, awards)),
      captures: media.captures[project.slug] ?? [],
    })),
    works: projects.filter((project) => !isScene(project)).map((project) => summarize(project, awards)),
    about: renderMarkdown(content.about),
    practices: content.practices,
    places: [
      ...viewPlaces(content.careers, "일"),
      ...viewPlaces(content.teams, "팀"),
      ...viewPlaces(content.schools, "학교"),
    ],
    awards: awards.map((award) => viewAward(award, projects)),
    talks: activities.filter((activity) => activity.role === "연사").map(viewActivity),
    events: activities.filter((activity) => ["전시", "참가"].includes(activity.role)).map(viewActivity),
    skills: groupSkills(content),
    certificates: {
      main: certificates.filter((certificate) => certificate.isMain).map(viewCertificate),
      other: certificates.filter((certificate) => !certificate.isMain).map(viewCertificate),
    },
  };
  const sentence = [...view.scenes, ...view.practices].map((item) => item.clause).join("");
  return { ...view, extendedFonts: needsExtendedFonts(sentence, JSON.stringify(view)) };
}

export function createWorkView(content: Content, slug: string): WorkView | null {
  const ordered = listProjects(content.projects);
  const index = ordered.findIndex((project) => project.slug === slug);
  if (index === -1) return null;
  const project = ordered[index];
  const view = {
    slug: project.slug,
    name: project.name,
    summary: project.summary,
    color: project.color,
    clause: project.scene,
    role: project.role,
    team: formatTeam(project.teamSize),
    period: formatPeriod(project.start, project.end),
    stack: project.stack,
    links: project.links,
    facts: project.facts,
    factsNote: project.factsNote,
    problem: project.problem ? renderMarkdown(project.problem) : null,
    work: project.work ? renderMarkdown(project.work) : null,
    outcome: project.outcome ? renderMarkdown(project.outcome) : null,
    awards: awardsOf(project, content.awards).map((award) => viewAward(award, content.projects)),
    captures: media.captures[project.slug] ?? [],
    socialImage: media.social[project.slug] ?? socialCard([project], project).url,
    next: summarize(ordered[(index + 1) % ordered.length], content.awards),
  };
  return { ...view, extendedFonts: needsExtendedFonts(view.clause ?? "", JSON.stringify(view)) };
}
