import { writeFile } from "node:fs/promises";
import path from "node:path";
import { setTimeout } from "node:timers/promises";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const origin = process.argv[2] ?? "http://127.0.0.1:3000";

const attempts = 4;

async function readContent() {
  for (let attempt = 1; ; attempt++) {
    const response = await fetch(new URL("/api/portfolio", origin));
    if (!response.ok) throw new Error(`Portfolio API responded with status ${response.status}`);
    const stale = response.headers.get("X-Content-Stale");
    if (stale === "none") return response.json();
    if (attempt === attempts) throw new Error(`Notion could not be read for: ${stale}`);
    await setTimeout(5_000);
  }
}

const content = await readContent();
await writeFile(path.join(root, "src/lib/server/content/snapshot.json"), `${JSON.stringify(content, null, 2)}\n`);
for (const [section, value] of Object.entries(content)) {
  console.log(`${section.padEnd(13)} ${Array.isArray(value) ? value.length : "text"}`);
}
