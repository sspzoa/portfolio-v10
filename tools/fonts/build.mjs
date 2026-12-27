import { createHash } from "node:crypto";
import { copyFile, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import subsetFont from "subset-font";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const cacheRoot = path.join(root, "node_modules/.cache/fonts");
const outputRoot = path.join(root, "public/fonts");

const sources = {
  voice: {
    file: "hahmlet",
    url: "https://raw.githubusercontent.com/google/fonts/ddfc7df572c50e632dd8a5a70fba9d56ffb696ff/ofl/hahmlet/Hahmlet%5Bwght%5D.ttf",
    axes: { wght: 600 },
  },
  text: {
    file: "wanted-sans",
    url: "https://cdn.jsdelivr.net/gh/wanteddev/wanted-sans@v1.0.3/packages/wanted-sans/fonts/variable/WantedSansVariable.ttf",
    axes: { wght: { min: 400, max: 700 } },
  },
};

async function readSource({ file, url }) {
  const cached = path.join(cacheRoot, `${file}.ttf`);
  try {
    return await readFile(cached);
  } catch {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`${file} download failed with status ${response.status}`);
    const font = Buffer.from(await response.arrayBuffer());
    await mkdir(cacheRoot, { recursive: true });
    await writeFile(cached, font);
    return font;
  }
}

function uniqueCharacters(text) {
  return [...new Set(text)]
    .filter((character) => character >= " ")
    .sort()
    .join("");
}

const ascii = Array.from({ length: 95 }, (_, index) => String.fromCharCode(32 + index)).join("");
const content = JSON.parse(await readFile(path.join(root, "src/lib/server/content/snapshot.json"), "utf8"));
const captions = await readFile(path.join(root, "tools/media/captions.json"), "utf8");
const menuGlyphs = await readFile(path.join(root, "tools/fonts/menu-glyphs.txt"), "utf8");
const profile = await readFile(path.join(root, "src/lib/profile.ts"), "utf8");
const closing = profile.match(/closing: "([^"]+)"/)[1];
const sourceFiles = (await readdir(path.join(root, "src"), { recursive: true })).filter((file) => /\.tsx?$/.test(file));
const interfaceText = await Promise.all(sourceFiles.map((file) => readFile(path.join(root, "src", file), "utf8")));

const sentence = [
  closing,
  ...content.projects.map((project) => project.scene ?? ""),
  ...content.practices.map((practice) => practice.clause),
].join("");
const characters = {
  voice: uniqueCharacters(sentence),
  text: uniqueCharacters(ascii + JSON.stringify(content) + captions + menuGlyphs + interfaceText.join("")),
};

await rm(outputRoot, { recursive: true, force: true });
await mkdir(outputRoot, { recursive: true });
const manifest = {};
const ogRoot = path.join(root, "assets/fonts");
await mkdir(ogRoot, { recursive: true });
const hangul = Array.from({ length: 11172 }, (_, i) => String.fromCharCode(0xac00 + i)).join("");
for (const [role, source] of Object.entries(sources)) {
  const original = await readSource(source);
  const og = await subsetFont(original, ascii + hangul + characters.text + characters.voice, {
    targetFormat: "woff",
    variationAxes: { wght: 600 },
  });
  await writeFile(path.join(ogRoot, `${source.file}.woff`), og);
  const font = await subsetFont(original, characters[role], {
    targetFormat: "woff2",
    variationAxes: source.axes,
  });
  const hash = createHash("sha256").update(font).digest("hex").slice(0, 8);
  const file = `${source.file}.${hash}.woff2`;
  await writeFile(path.join(outputRoot, file), font);
  await copyFile(
    path.join(root, `tools/fonts/licenses/${source.file}-OFL.txt`),
    path.join(outputRoot, `${source.file}-OFL.txt`),
  );
  manifest[role] = { url: `/fonts/${file}`, characters: characters[role] };
  console.log(`${source.file.padEnd(12)} ${characters[role].length} glyphs  ${(font.length / 1024).toFixed(1)} KB`);
}
await writeFile(path.join(root, "src/lib/media/fonts.json"), `${JSON.stringify(manifest, null, 2)}\n`);
