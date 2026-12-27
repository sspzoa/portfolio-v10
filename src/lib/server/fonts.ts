import "server-only";
import manifest from "~/lib/media/fonts.json";

const voiceGlyphs = new Set(manifest.voice.characters);
const textGlyphs = new Set(manifest.text.characters);

export const fontFiles = { voice: manifest.voice.url, text: manifest.text.url };

function lacks(glyphs: Set<string>, text: string): boolean {
  for (const character of text) {
    if (character > "~" && !glyphs.has(character)) return true;
  }
  return false;
}

export function needsExtendedFonts(sentence: string, text: string): boolean {
  return lacks(voiceGlyphs, sentence) || lacks(textGlyphs, text);
}
