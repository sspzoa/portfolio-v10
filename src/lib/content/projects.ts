import type { Fact, Project } from "./schemas.ts";

type SceneProject = Project & { scene: string };

export function splitProjects(projects: Project[]) {
  const scenes = projects
    .filter((project): project is SceneProject => !!project.scene)
    .sort((a, b) => (a.sceneOrder ?? 99) - (b.sceneOrder ?? 99));
  return { scenes, others: projects.filter((project) => !project.scene) };
}

function readCount(facts: Fact[], label: string): number | null {
  const value = facts.find((fact) => fact.label === label)?.value;
  if (!value || !/^(?:\d+|\d{1,3}(?:,\d{3})+)\s*건?$/.test(value)) return null;
  const count = Number.parseInt(value.replaceAll(",", ""), 10);
  return Number.isSafeInteger(count) ? count : null;
}

export function paymentCounts(project: Project) {
  if (project.slug !== "dimipay-v2") return null;
  const total = readCount(project.facts, "결제");
  const highlighted = readCount(project.facts, "얼굴 인식 결제");
  if (!total || highlighted === null || highlighted > total) return null;
  return { total, highlighted };
}
