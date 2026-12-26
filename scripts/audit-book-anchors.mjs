import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";

const placesRoot = "dist/places";
const sourceAnchors = new Map();
const missing = [];
let checked = 0;

async function anchorsFor(sourceId) {
  if (!sourceAnchors.has(sourceId)) {
    const html = await readFile(join("dist/sources", sourceId, "index.html"), "utf8");
    const anchors = [...html.matchAll(/\s(?:id|data-card-fragment)="([^"]+)"/gu)]
      .map((match) => match[1]);
    sourceAnchors.set(sourceId, new Set(anchors));
  }
  return sourceAnchors.get(sourceId);
}

for (const entry of await readdir(placesRoot, { withFileTypes: true })) {
  if (!entry.isDirectory()) continue;
  const page = await readFile(join(placesRoot, entry.name, "index.html"), "utf8");
  const links = page.matchAll(/href="\.\.\/\.\.\/sources\/([^/]+)\/#([^"]+)"/gu);
  for (const link of links) {
    checked += 1;
    const bookSlug = decodeURIComponent(link[1]);
    const anchor = decodeURIComponent(link[2]);
    if (!(await anchorsFor(bookSlug)).has(anchor)) {
      missing.push(`${entry.name}: sources/${bookSlug}/#${anchor}`);
    }
  }
  const sourceFrames = page.matchAll(/<iframe\b[^>]*\bsrc="\.\.\/\.\.\/sources\/([^/]+)\/(\?[^"]+)"/gu);
  for (const frame of sourceFrames) {
    checked += 1;
    const bookSlug = decodeURIComponent(frame[1]);
    const url = new URL(frame[2].replaceAll("&amp;", "&"), "https://example.invalid/");
    const anchor = url.searchParams.get("fragment") ?? decodeURIComponent(url.hash.slice(1));
    if (!(await anchorsFor(bookSlug)).has(anchor)) {
      missing.push(`${entry.name}: embedded sources/${bookSlug}/#${anchor}`);
    }
  }
}

if (missing.length > 0) {
  console.error(`Не найдены якоря (${missing.length}):\n${missing.join("\n")}`);
  process.exitCode = 1;
} else {
  console.log(`Проверено ссылок на цитаты: ${checked}. Все якоря существуют.`);
}
