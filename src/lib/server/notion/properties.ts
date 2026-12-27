import type { DateProperty, RichTextSegment } from "~/lib/server/notion/schemas";

export function readText(segments: RichTextSegment[]): string {
  return segments
    .map((segment) => segment.plain_text)
    .join("")
    .trim();
}

export function readOptionalText(segments: RichTextSegment[]): string | null {
  return readText(segments) || null;
}

function emphasize(text: string): string {
  return text
    .split("\n")
    .map((line) => (line.trim() ? line.replace(/^(\s*)(.*?)(\s*)$/s, "$1**$2**$3") : line))
    .join("\n");
}

function readHref(segment: RichTextSegment): string | null {
  return segment.href ?? segment.text?.link?.url ?? null;
}

export function readMarkdown(segments: RichTextSegment[]): string | null {
  const text = segments
    .map((segment) => {
      const content = segment.plain_text;
      if (!content.trim()) return content;
      const formatted = segment.annotations?.bold ? emphasize(content) : content;
      const href = readHref(segment);
      return href ? `[${formatted}](${href})` : formatted;
    })
    .join("");
  return text.trim() ? text : null;
}

export function readLinks(segments: RichTextSegment[]): { label: string; href: string }[] {
  return segments.flatMap((segment) => {
    const label = segment.plain_text.trim();
    const href = readHref(segment);
    return label && href ? [{ label, href }] : [];
  });
}

export function readPeriod(property: DateProperty): { start: string | null; end: string | null } {
  return { start: property.date?.start.slice(0, 10) ?? null, end: property.date?.end?.slice(0, 10) ?? null };
}
