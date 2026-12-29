import { z } from "zod";

const dateSchema = z.iso.date().nullable();

const periodFields = { start: dateSchema, end: dateSchema };

const factSchema = z.object({ label: z.string().min(1), value: z.string().min(1) });

export const hrefSchema = z
  .url({ protocol: /^(https?|mailto)$/, normalize: true })
  .nullable()
  .catch(null);

const linkSchema = z
  .object({ label: z.string().min(1), href: hrefSchema })
  .transform(({ label, href }) => ({ label, href: label.endsWith("(비공개)") ? null : href }));

export const projectSchema = z.object({
  id: z.string(),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  name: z.string().min(1),
  summary: z.string(),
  color: z
    .string()
    .regex(/^#[0-9a-f]{6}$/i)
    .catch("#3C3C43"),
  scene: z.string().nullable(),
  sceneOrder: z.number().nullable(),
  intro: z.string().nullable(),
  facts: z.array(factSchema),
  factsNote: z.string().nullable(),
  role: z.string().nullable(),
  teamSize: z.int().positive().nullable(),
  problem: z.string().nullable(),
  work: z.string().nullable(),
  outcome: z.string().nullable(),
  stack: z.array(z.string()),
  links: z.array(linkSchema),
  ...periodFields,
});

export const awardSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  tier: z.string().nullable(),
  date: dateSchema,
  projectId: z.string().nullable(),
});

export const placeSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  role: z.string().nullable(),
  description: z.string().nullable(),
  ...periodFields,
});

export const practiceSchema = z.object({ id: z.string(), clause: z.string().min(1), body: z.string() });

export const skillSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  category: z.string().min(1),
  isMain: z.boolean(),
});

export const certificateSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  institution: z.string().nullable(),
  isMain: z.boolean(),
  date: dateSchema,
});

export const activitySchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  role: z.string(),
  hosts: z.array(z.string()),
  ...periodFields,
});

export const contentSchema = z.object({
  about: z.string().min(1),
  practices: z.array(practiceSchema).min(1),
  projects: z.array(projectSchema).min(1),
  careers: z.array(placeSchema).min(1),
  teams: z.array(placeSchema).min(1),
  schools: z.array(placeSchema).min(1),
  awards: z.array(awardSchema).min(1),
  skills: z.array(skillSchema).min(1),
  certificates: z.array(certificateSchema).min(1),
  activities: z.array(activitySchema).min(1),
});

export type Fact = z.infer<typeof factSchema>;
export type ProjectLink = z.infer<typeof linkSchema>;
export type Project = z.infer<typeof projectSchema>;
export type Award = z.infer<typeof awardSchema>;
export type Place = z.infer<typeof placeSchema>;
export type Skill = z.infer<typeof skillSchema>;
export type Certificate = z.infer<typeof certificateSchema>;
export type Activity = z.infer<typeof activitySchema>;
export type Content = z.infer<typeof contentSchema>;
