import { createHash } from "node:crypto";
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const captureRoot = path.join(root, "tools/thumbnails/projects");
const outputRoot = path.join(root, "public/media");
const manifestPath = path.join(root, "src/lib/media/manifest.json");

const awardsSource = "405fc2ab-6a7e-4a82-ad81-32a95f57fc60";
const projectsSource = "4314b88e-8d9d-4c21-b890-4ae84eeb9998";

const widths = {
  phone: [240, 390, 780],
  tablet: [240, 560, 1120],
  desktop: [400, 800, 1600, 2400],
  image: [400, 800],
  award: [360, 1080],
};

function deviceFor(width, height) {
  const ratio = height / width;
  if (ratio > 1.9) return "phone";
  if (ratio > 1.25) return "tablet";
  if (ratio < 0.66 && ratio > 0.6) return "desktop";
  return "image";
}

async function emit(buffer, directory, name, extension) {
  const hash = createHash("sha256").update(buffer).digest("hex").slice(0, 8);
  const file = `${name}.${hash}.${extension}`;
  await mkdir(path.join(outputRoot, directory), { recursive: true });
  await writeFile(path.join(outputRoot, directory, file), buffer);
  return `/media/${directory}/${file}`;
}

async function picture(input, directory, name, sizes) {
  const { width, height } = await sharp(input).metadata();
  const usable = sizes.filter((size) => size < width);
  const targets = usable.length < sizes.length ? [...usable, Math.min(width, sizes.at(-1))] : usable;
  const avif = await Promise.all(
    targets.map(async (size) => {
      const buffer = await sharp(input)
        .resize(size)
        .avif({ quality: 58, effort: 6, chromaSubsampling: "4:4:4" })
        .toBuffer();
      return `${await emit(buffer, directory, `${name}-${size}`, "avif")} ${size}w`;
    }),
  );
  const middle = targets[Math.floor((targets.length - 1) / 2)];
  const fallback = await sharp(input).resize(middle).webp({ quality: 82, effort: 6 }).toBuffer();
  return {
    width,
    height,
    avif: avif.join(", "),
    fallback: await emit(fallback, directory, `${name}-${middle}`, "webp"),
  };
}

async function readToken() {
  if (process.env.NOTION_TOKEN) return process.env.NOTION_TOKEN;
  const env = await readFile(path.join(root, ".env.local"), "utf8");
  return env.match(/^NOTION_TOKEN=["']?([^"'\n]+)/m)?.[1];
}

async function queryAll(token, source) {
  const pages = [];
  let cursor;
  do {
    const response = await fetch(`https://api.notion.com/v1/data_sources/${source}/query`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Notion-Version": "2025-09-03",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ page_size: 100, ...(cursor ? { start_cursor: cursor } : {}) }),
    });
    if (!response.ok) throw new Error(`Notion query failed with status ${response.status}`);
    const body = await response.json();
    pages.push(...body.results);
    cursor = body.has_more ? body.next_cursor : undefined;
  } while (cursor);
  return pages;
}

async function download(file) {
  const response = await fetch(file.type === "external" ? file.external.url : file.file.url);
  if (!response.ok) throw new Error(`File download failed with status ${response.status}`);
  return Buffer.from(await response.arrayBuffer());
}

async function buildCaptures() {
  const captions = JSON.parse(await readFile(path.join(root, "tools/media/captions.json"), "utf8"));
  const order = Object.keys(captions);
  const captures = {};
  for (const slug of (await readdir(captureRoot)).sort()) {
    const directory = path.join(captureRoot, slug, "screens");
    const files = (await readdir(directory).catch(() => [])).filter((file) => file.endsWith(".png"));
    if (!files.length) continue;
    const rank = (file) => order.indexOf(`${slug}/${path.basename(file, ".png")}`);
    files.sort((a, b) => rank(a) - rank(b));
    captures[slug] = [];
    for (const file of files) {
      const input = await readFile(path.join(directory, file));
      const { width, height } = await sharp(input).metadata();
      const device = deviceFor(width, height);
      const name = path.basename(file, ".png");
      const caption = captions[`${slug}/${name}`];
      if (!caption) throw new Error(`tools/media/captions.json has no entry for ${slug}/${name}`);
      captures[slug].push({ name, device, caption, ...(await picture(input, slug, name, widths[device])) });
    }
    console.log(`captures  ${slug}  ${captures[slug].map((capture) => capture.device).join(", ")}`);
  }
  return captures;
}

async function buildAwards(token) {
  const awards = {};
  for (const page of await queryAll(token, awardsSource)) {
    const [photo] = page.properties.photos.files;
    if (!photo) continue;
    const input = await sharp(await download(photo))
      .rotate()
      .toBuffer();
    awards[page.id] = await picture(input, "awards", page.id.replaceAll("-", "").slice(0, 12), widths.award);
  }
  console.log(`awards    ${Object.keys(awards).length}`);
  return awards;
}

async function buildAwardDocuments(awards) {
  const directory = path.join(root, "tools/media/awards");
  const files = new Set(await readdir(directory));
  const documents = {};
  for (const id of Object.keys(awards)) {
    const file = `${id}.png`;
    if (!files.has(file)) continue;
    const name = id.replaceAll("-", "").slice(0, 12);
    documents[id] = await picture(path.join(directory, file), "award-documents", name, widths.award);
  }
  console.log(`documents ${Object.keys(documents).length}`);
  return documents;
}

async function buildSocialImages(token) {
  const social = {};
  for (const page of await queryAll(token, projectsSource)) {
    const slug = page.properties.slug.rich_text.map((segment) => segment.plain_text).join("");
    if (!slug || !page.cover) continue;
    const input = await sharp(await download(page.cover))
      .resize(1200, 675, { fit: "cover" })
      .jpeg({ quality: 84, mozjpeg: true })
      .toBuffer();
    social[slug] = await emit(input, slug, "social", "jpg");
  }
  console.log(`social    ${Object.keys(social).length}`);
  return social;
}

async function buildMedia() {
  const token = await readToken();
  if (!token) throw new Error("NOTION_TOKEN is required to read award photos and project covers");

  await rm(outputRoot, { recursive: true, force: true });
  const captures = await buildCaptures();
  const [awards, social] = await Promise.all([buildAwards(token), buildSocialImages(token)]);
  return { captures, awards, social };
}

const manifest = process.argv.includes("--award-documents")
  ? JSON.parse(await readFile(manifestPath, "utf8"))
  : await buildMedia();
manifest.awardDocuments = await buildAwardDocuments(manifest.awards);
await mkdir(path.dirname(manifestPath), { recursive: true });
await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
