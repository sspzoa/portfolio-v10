import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { splitProjects } from "../../src/lib/content/projects.ts";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

function createIcon(images) {
  const header = Buffer.alloc(6 + images.length * 16);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  images.forEach(({ size, data }, index) => {
    const entry = 6 + index * 16;
    header.writeUInt8(size, entry);
    header.writeUInt8(size, entry + 1);
    header.writeUInt16LE(1, entry + 4);
    header.writeUInt16LE(32, entry + 6);
    header.writeUInt32LE(data.length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += data.length;
  });
  return Buffer.concat([header, ...images.map(({ data }) => data)]);
}

async function buildIcons() {
  const content = JSON.parse(await readFile(path.join(root, "src/lib/server/content/snapshot.json"), "utf8"));
  const { scenes } = splitProjects(content.projects);
  const colors = scenes.map((project) => project.color);
  const width = 28 / colors.length;
  const stripes = colors.map(
    (color, index) => `<path fill="${color}" d="M${index * width} 0h${width}v28H${index * width}z"/>`,
  );
  const drawing = (radius) =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 28 28"><clipPath id="a"><rect width="28" height="28" rx="${radius}"/></clipPath><g clip-path="url(#a)">${stripes.join("")}</g></svg>`;
  await writeFile(path.join(root, "public/favicon.svg"), `${drawing(6)}\n`);
  const small = await sharp(Buffer.from(drawing(6)), { density: 72 })
    .resize(28, 28)
    .extend({ top: 2, right: 2, bottom: 2, left: 2, background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();
  await writeFile(path.join(root, "public/favicon.ico"), createIcon([{ size: 32, data: small }]));
  await sharp(Buffer.from(drawing(0)), { density: 900 })
    .resize(180, 180)
    .png()
    .toFile(path.join(root, "public/apple-touch-icon.png"));
}

await buildIcons();
