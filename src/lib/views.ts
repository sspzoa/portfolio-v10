import type { Fact, ProjectLink } from "~/lib/content/schemas";

export type RenderedHtml = string & { readonly __renderedHtml: unique symbol };

export interface PictureSource {
  width: number;
  height: number;
  avif: string;
  fallback: string;
}

export interface Capture extends PictureSource {
  name: string;
  device: "phone" | "tablet" | "desktop" | "image";
  caption: string;
}

export interface AwardView {
  id: string;
  name: string;
  tier: string | null;
  date: string | null;
  project: { slug: string; name: string } | null;
  photo: PictureSource | null;
  document: PictureSource | null;
}

export interface SceneView {
  slug: string;
  name: string;
  clause: string;
  color: string;
  intro: string;
  role: string | null;
  team: string | null;
  period: string | null;
  facts: Fact[];
  factsNote: string | null;
  award: string | null;
  captures: Capture[];
}

export interface WorkSummary {
  slug: string;
  name: string;
  summary: string;
  color: string;
  period: string | null;
  award: string | null;
  capture: Capture | null;
}

export type PlaceGroup = "일" | "팀" | "학교";

export interface PlaceView {
  id: string;
  group: PlaceGroup;
  name: string;
  role: string | null;
  start: string;
  end: string | null;
  period: string;
  description: RenderedHtml | null;
}

export interface RecordView {
  id: string;
  name: string;
  note: string | null;
  date: string | null;
}

export interface SkillGroupView {
  name: string;
  main: string[];
  other: string[];
}

export interface HomeView {
  socialImage: string;
  scenes: SceneView[];
  works: WorkSummary[];
  about: RenderedHtml;
  practices: { id: string; clause: string; body: string }[];
  places: PlaceView[];
  awards: AwardView[];
  talks: RecordView[];
  events: RecordView[];
  skills: SkillGroupView[];
  certificates: { main: RecordView[]; other: RecordView[] };
  extendedFonts: boolean;
}

export interface WorkView {
  slug: string;
  name: string;
  summary: string;
  color: string;
  clause: string | null;
  role: string | null;
  team: string | null;
  period: string | null;
  stack: string[];
  links: ProjectLink[];
  facts: Fact[];
  factsNote: string | null;
  problem: RenderedHtml | null;
  work: RenderedHtml | null;
  outcome: RenderedHtml | null;
  awards: AwardView[];
  captures: Capture[];
  socialImage: string;
  next: WorkSummary;
  extendedFonts: boolean;
}
