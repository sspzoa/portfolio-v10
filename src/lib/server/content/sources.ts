import "server-only";
import { z } from "zod";
import {
  activitySchema,
  awardSchema,
  type Content,
  certificateSchema,
  placeSchema,
  practiceSchema,
  projectSchema,
  skillSchema,
} from "~/lib/content/schemas";
import { NotionPayloadError } from "~/lib/server/notion/errors";
import { readLinks, readMarkdown, readOptionalText, readPeriod, readText } from "~/lib/server/notion/properties";
import { type NotionSort, queryDataSource } from "~/lib/server/notion/query";
import {
  checkboxPropertySchema,
  datePropertySchema,
  multiSelectPropertySchema,
  numberPropertySchema,
  relationPropertySchema,
  richTextPropertySchema,
  selectPropertySchema,
  titlePropertySchema,
} from "~/lib/server/notion/schemas";

const sources = {
  about: "25fcc9b7-2a9c-80f4-a759-000b59d1f09f",
  practices: "443cc9b7-2a9c-81c9-b7e3-000b07fe15f7",
  projects: "4314b88e-8d9d-4c21-b890-4ae84eeb9998",
  careers: "2c6cc9b7-2a9c-81fa-acfd-000bdde3a07f",
  teams: "b67f0d03-5df5-4cb4-a3e6-0b3e05cf744a",
  schools: "2c6cc9b7-2a9c-8170-8a33-000bb91df281",
  awards: "405fc2ab-6a7e-4a82-ad81-32a95f57fc60",
  skills: "6ea68ec8-532c-4499-9eb7-1ea85b91440b",
  certificates: "3cedc9df-03cd-4f10-ba58-0285dee8c4c1",
  activities: "889a539f-82dc-4f83-ab36-340172a96423",
} satisfies Record<keyof Content, string>;

const newestFirst = [{ property: "date", direction: "descending" }] as const;
const noteLabel = "기준";

function pageSchema<Shape extends z.ZodRawShape>(properties: Shape) {
  return z.object({ id: z.string().min(1), properties: z.object(properties) });
}

async function collect<PageSchema extends z.ZodType, EntitySchema extends z.ZodType>(options: {
  section: keyof Content;
  sorts: readonly NotionSort[];
  page: PageSchema;
  entity: EntitySchema;
  map: (page: z.output<PageSchema>) => z.input<EntitySchema>;
}): Promise<z.output<EntitySchema>[]> {
  const { section, sorts } = options;
  const pages = await queryDataSource(sources[section], sorts);
  const entities = pages.flatMap((raw) => {
    const page = options.page.safeParse(raw);
    const entity = page.success ? options.entity.safeParse(options.map(page.data)) : null;
    if (entity?.success) return [entity.data];
    console.warn("Content row skipped", { section, kind: page.success ? "invalid-entity" : "invalid-page" });
    return [];
  });
  if (!entities.length) throw new NotionPayloadError("Notion data source has no valid rows");
  return entities;
}

function parseFacts(text: string) {
  const facts = text
    .split("\n")
    .map((line) => line.split("|").map((part) => part.trim()))
    .filter((parts) => parts.length === 2 && parts[0] && parts[1])
    .map(([label, value]) => ({ label, value }));
  return {
    facts: facts.filter((fact) => fact.label !== noteLabel),
    factsNote: facts.find((fact) => fact.label === noteLabel)?.value ?? null,
  };
}

const projectPage = pageSchema({
  name: titlePropertySchema,
  slug: richTextPropertySchema,
  shortDescription: richTextPropertySchema,
  color: richTextPropertySchema,
  scene: richTextPropertySchema,
  sceneOrder: numberPropertySchema,
  intro: richTextPropertySchema,
  facts: richTextPropertySchema,
  role: richTextPropertySchema,
  teamSize: numberPropertySchema,
  problem: richTextPropertySchema,
  work: richTextPropertySchema,
  outcome: richTextPropertySchema,
  stack: multiSelectPropertySchema,
  links: richTextPropertySchema,
  workPeriod: datePropertySchema,
});

function loadProjects() {
  return collect({
    section: "projects",
    sorts: [{ property: "workPeriod", direction: "descending" }],
    page: projectPage,
    entity: projectSchema,
    map: ({ id, properties }) => {
      const slug = readText(properties.slug.rich_text);
      return {
        id,
        slug: slug || id.replaceAll("-", ""),
        name: readText(properties.name.title),
        summary: readText(properties.shortDescription.rich_text),
        color: readText(properties.color.rich_text),
        scene: readOptionalText(properties.scene.rich_text),
        sceneOrder: properties.sceneOrder.number,
        intro: readOptionalText(properties.intro.rich_text),
        ...parseFacts(readText(properties.facts.rich_text)),
        role: readOptionalText(properties.role.rich_text),
        teamSize: properties.teamSize.number,
        problem: readMarkdown(properties.problem.rich_text),
        work: readMarkdown(properties.work.rich_text),
        outcome: readMarkdown(properties.outcome.rich_text),
        stack: properties.stack.multi_select.map((option) => option.name),
        links: readLinks(properties.links.rich_text),
        ...readPeriod(properties.workPeriod),
      };
    },
  });
}

function loadAwards() {
  return collect({
    section: "awards",
    sorts: newestFirst,
    page: pageSchema({
      name: titlePropertySchema,
      tier: richTextPropertySchema,
      date: datePropertySchema,
      project: relationPropertySchema,
    }),
    entity: awardSchema,
    map: ({ id, properties }) => ({
      id,
      name: readText(properties.name.title),
      tier: readOptionalText(properties.tier.rich_text),
      date: readPeriod(properties.date).start,
      projectId: properties.project.relation[0]?.id ?? null,
    }),
  });
}

const placeProperties = {
  organization: richTextPropertySchema,
  description: richTextPropertySchema,
  date: datePropertySchema,
};

const rolePage = pageSchema({ ...placeProperties, role: titlePropertySchema });
const schoolPage = pageSchema({ ...placeProperties, department: titlePropertySchema });

function loadPlaces(section: "careers" | "teams" | "schools") {
  return collect({
    section,
    sorts: newestFirst,
    page: section === "schools" ? schoolPage : rolePage,
    entity: placeSchema,
    map: ({ id, properties }) => {
      const role = readText("department" in properties ? properties.department.title : properties.role.title);
      return {
        id,
        name: readText(properties.organization.rich_text) || role,
        role: role || null,
        description: readMarkdown(properties.description.rich_text),
        ...readPeriod(properties.date),
      };
    },
  });
}

function loadPractices() {
  return collect({
    section: "practices",
    sorts: [{ property: "order", direction: "ascending" }],
    page: pageSchema({ name: titlePropertySchema, body: richTextPropertySchema }),
    entity: practiceSchema,
    map: ({ id, properties }) => ({
      id,
      clause: readText(properties.name.title),
      body: readText(properties.body.rich_text),
    }),
  });
}

function loadSkills() {
  return collect({
    section: "skills",
    sorts: [
      { property: "category", direction: "ascending" },
      { property: "name", direction: "ascending" },
    ],
    page: pageSchema({ name: titlePropertySchema, category: selectPropertySchema, isMain: checkboxPropertySchema }),
    entity: skillSchema,
    map: ({ id, properties }) => ({
      id,
      name: readText(properties.name.title),
      category: properties.category.select?.name ?? "기타",
      isMain: properties.isMain.checkbox,
    }),
  });
}

function loadCertificates() {
  return collect({
    section: "certificates",
    sorts: newestFirst,
    page: pageSchema({
      name: titlePropertySchema,
      institution: richTextPropertySchema,
      isMain: checkboxPropertySchema,
      date: datePropertySchema,
    }),
    entity: certificateSchema,
    map: ({ id, properties }) => ({
      id,
      name: readText(properties.name.title),
      institution: readOptionalText(properties.institution.rich_text),
      isMain: properties.isMain.checkbox,
      date: readPeriod(properties.date).start,
    }),
  });
}

function loadActivities() {
  return collect({
    section: "activities",
    sorts: newestFirst,
    page: pageSchema({
      name: titlePropertySchema,
      role: selectPropertySchema,
      host: multiSelectPropertySchema,
      date: datePropertySchema,
    }),
    entity: activitySchema,
    map: ({ id, properties }) => ({
      id,
      name: readText(properties.name.title),
      role: properties.role.select?.name ?? "",
      hosts: properties.host.multi_select.map((option) => option.name),
      ...readPeriod(properties.date),
    }),
  });
}

async function loadAbout() {
  const [about] = await collect({
    section: "about",
    sorts: [],
    page: pageSchema({ content: richTextPropertySchema }),
    entity: z.string().min(1),
    map: ({ properties }) => readMarkdown(properties.content.rich_text) ?? "",
  });
  return about;
}

export const contentLoaders: { [Key in keyof Content]: () => Promise<Content[Key]> } = {
  about: loadAbout,
  practices: loadPractices,
  projects: loadProjects,
  careers: () => loadPlaces("careers"),
  teams: () => loadPlaces("teams"),
  schools: () => loadPlaces("schools"),
  awards: loadAwards,
  skills: loadSkills,
  certificates: loadCertificates,
  activities: loadActivities,
};
