import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { places } from "./load-database.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const text = (html) => html.replace(/<[^>]+>/gu, "").replace(/\s+/gu, " ").trim();
const year = (period) => Number(String(period).match(/\d{4}/u)?.[0] ?? Infinity)
  - (/^до\s+/iu.test(String(period)) ? .5 : 0);
const renderedNames = (place) => {
  const groups = new Map();
  for (const state of place.name_states ?? []) {
    const period = state.display_period ?? state.observed_year;
    if (!period || state.assertion_kind === "editorial") continue;
    const typeLabel = state.type_label?.toLocaleLowerCase("ru-RU");
    const suffixPogost = state.type_code === "pogost" && typeLabel && /(?:ск(?:ий|ой)|ций)$/iu.test(state.name);
    const name = suffixPogost ? `${state.name} ${typeLabel}` : state.name;
    const prefix = typeLabel && !suffixPogost ? `${typeLabel} ` : "";
    const group = groups.get(period) ?? { period, names: new Map(), position: state.position, year: year(period) };
    group.names.set(prefix + name, { name, prefix });
    group.position = Math.min(group.position, state.position);
    groups.set(period, group);
  }
  return [...groups.values()]
    .sort((left, right) => left.year - right.year || left.position - right.position)
    .map(({ period, names }) => {
      const entries = [...names.values()];
      const labels = entries.map(({ name, prefix }, index) =>
        (prefix === entries[index - 1]?.prefix ? "" : prefix) + name
      );
      return `${period} — ${labels.join("; ")}`;
    })
    .join(" ");
};

const failures = [];
for (const place of places) {
  const page = await readFile(path.join(root, "dist", "places", place.id, "index.html"), "utf8");
  const heading = text(/<div class="place-info">[\s\S]*?<h1>([\s\S]*?)<\/h1>/u.exec(page)?.[1] ?? "");
  if (heading !== place.name) failures.push(`${place.id}: главное имя карточки «${heading}» != базе «${place.name}».`);
  const expected = renderedNames(place);
  if (!expected) continue;
  const names = text(/<summary><span class="overview-label">\s*Названия\s*<\/span><\/summary>\s*<ul class="overview-value">([\s\S]*?)<\/ul>/u.exec(page)?.[1] ?? "");
  if (names !== expected) failures.push(`${place.id}: названия карточки «${names}» != базе «${expected}».`);
}

if (failures.length) throw new Error(`Названия карточек не соответствуют базе (${failures.length}):\n${failures.join("\n")}`);
console.log(`Названия карточек сверены с базой: ${places.length}.`);
