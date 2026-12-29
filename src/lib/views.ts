import type { Fact, ProjectLink } from "~/lib/content/schemas";

export type { Fact };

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
  details: Fact[];
  factsNote: string | null;
  payments: { total: number; highlighted: number } | null;
  award: string | null;
  captures: Capture[];
}

interface WorkPreview {
  slug: string;
  name: string;
  summary: string;
  color: string;
}

export interface WorkSummary extends WorkPreview {
  period: string | null;
  award: string | null;
  capture: Capture | null;
}

export type PlaceGroup = "일" | "팀" | "학교";

export interface PlaceView {
  group: PlaceGroup;
  name: string;
  role: string | null;
  start: string;
  end: string | null;
  period: string;
  description: RenderedHtml | null;
}

export interface RecordView {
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
  practices: { clause: string; body: string }[];
  places: PlaceView[];
  awards: AwardView[];
  talks: RecordView[];
  events: RecordView[];
  skills: SkillGroupView[];
  certificates: { main: RecordView[]; other: RecordView[] };
  extendedFonts: boolean;
}

export interface WorkView extends WorkPreview {
  clause: string | null;
  details: Fact[];
  links: ProjectLink[];
  facts: Fact[];
  factsNote: string | null;
  problem: RenderedHtml | null;
  work: RenderedHtml | null;
  outcome: RenderedHtml | null;
  awards: Pick<AwardView, "name" | "tier">[];
  captures: Capture[];
  socialImage: string;
  next: WorkPreview;
  extendedFonts: boolean;
}
