import path from "node:path";
import { fileURLToPath } from "node:url";
import { DatabaseSync } from "node:sqlite";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const databasePath = path.join(root, "data", "belozerye.sqlite");

const db = new DatabaseSync(databasePath, { readOnly: true });
const parseRaw = (value) => JSON.parse(value);
const byParent = (sql, parentField, valueField) => {
  const result = new Map();
  for (const row of db.prepare(sql).all()) {
    const values = result.get(row[parentField]) ?? [];
    values.push(row[valueField]);
    result.set(row[parentField], values);
  }
  return result;
};
const placeNames = byParent(
  `SELECT place_id, name FROM place_names
   WHERE name_kind = 'legacy' ORDER BY place_id, id`,
  "place_id", "name"
);
const placeTypePattern = "(?:деревня|деревни|полдеревни|полдеревня|пустошь|пустоши|пустош|селище|селища|починок|новцо|займище)";
const typeCodesByLabel = new Map(db.prepare("SELECT code, label FROM place_types").all()
  .map(({ code, label }) => [label.toLocaleLowerCase("ru-RU"), code]));
const typeLabelsByCode = new Map(db.prepare("SELECT code, label FROM place_types").all()
  .map(({ code, label }) => [code, label]));
const normalizePrimaryName = (name) => String(name ?? "")
  .replace(new RegExp(`^что\\s+(?:было|была|был|были)\\s+${placeTypePattern}\\s+`, "iu"), "")
  .trim();
const normalizeNameState = (state) => {
  const formerMatch = new RegExp(
    `^что\\s+(?:было|была|был|были)\\s+(${placeTypePattern})\\s+(.+)$`,
    "iu"
  ).exec(state.name);
  if (formerMatch) {
    const formerType = formerMatch[1].toLocaleLowerCase("ru-RU");
    const name = formerMatch[2].trim();
    const period = state.display_period ?? state.observed_year;
    return [
      {
        ...state,
        id: `${state.id}:former`, name, type_code: typeCodesByLabel.get(formerType) ?? state.type_code,
        type_label: typeLabelsByCode.get(typeCodesByLabel.get(formerType)) ?? formerMatch[1],
        observed_year: null, display_period: period ? `до ${period}` : null, assertion_kind: "inferred"
      },
      { ...state, name }
    ];
  }
  const alternativeMatch = /^(.*?),\s*(?:а\s+)?(?:зовут|называют)\s+(.+)$/iu.exec(state.name);
  if (!alternativeMatch) return [state];
  return [
    { ...state, name: alternativeMatch[1].trim() },
    { ...state, id: `${state.id}:alternative`, name: alternativeMatch[2].trim() }
  ];
};
const nameStatesByPlace = new Map();
const formerWastelands = [];
const formerWastelandPattern = /^(?:в\s+деревне|деревня)(?:\s+(?<village>[^,]+?))?(?:\s*,\s*|\s+)что\s+(?:была|были)\s+пустош(?:ь|ью)\s+(?<wasteland>\S[^,]*)/iu;
for (const row of db.prepare(`
  SELECT states.*, names.name, types.label AS type_label, mentions.source_name, mentions.historical_name_override
  FROM place_name_states AS states
  JOIN place_names AS names ON names.id = states.place_name_id
  LEFT JOIN place_types AS types ON types.code = states.type_code
  LEFT JOIN mentions ON mentions.id = states.source_mention_id
  ORDER BY states.place_id, states.position
`).all()) {
  const states = nameStatesByPlace.get(row.place_id) ?? [];
  const state = {
    id: row.id, name: row.name, type_label: row.type_label, observed_year: row.observed_year,
    display_period: row.display_period, assertion_kind: row.assertion_kind,
    source_mention_id: row.source_mention_id, position: row.position, type_code: row.type_code
  };
  states.push(state);
  nameStatesByPlace.set(row.place_id, states);
  if (state.assertion_kind !== "observed" || state.type_code !== "village" || !state.observed_year) continue;
  const former = formerWastelandPattern.exec(row.historical_name_override ?? "")
    ?? formerWastelandPattern.exec(row.source_name ?? "");
  if (!former) continue;
  const { village, wasteland } = former.groups;
  const name = village ? wasteland.replace(/\s*\[[^\]]+\]/gu, "")
    .replace(/\s+на\s+(?:реке|речке|ручье|ручью)(?=\s|$).*$/iu, "").replace(/[.\s]+$/u, "").trim() : state.name;
  if (!name) continue;
  formerWastelands.push({
    placeId: row.place_id,
    state: {
      ...state, id: `${state.id}:former-wasteland`, name, type_code: "pustosh",
      type_label: typeLabelsByCode.get("pustosh"), observed_year: null,
      display_period: `до ${state.observed_year}`, assertion_kind: "inferred"
    }
  });
}
for (const { placeId, state } of formerWastelands) {
  const states = nameStatesByPlace.get(placeId);
  if (!states.some((existing) => existing.source_mention_id === state.source_mention_id
    && existing.type_code === state.type_code && existing.display_period === state.display_period)) {
    states.push(state);
  }
}
const administrativeUnitsById = new Map(db.prepare("SELECT id, kind, CASE WHEN kind='subdivision' THEN COALESCE(label,name) ELSE name END AS name, parent_id FROM administrative_units").all()
  .map((unit) => [unit.id, unit]));
const administrativeUnitPath = (unitId) => {
  const names = [];
  const visited = new Set();
  while (unitId) {
    if (visited.has(unitId)) throw new Error(`Circular administrative hierarchy at ${unitId}.`);
    visited.add(unitId);
    const unit = administrativeUnitsById.get(unitId);
    if (!unit) throw new Error(`Unknown administrative unit ${unitId}.`);
    // Higher-level affiliations come from the mention to preserve historical changes.
    if (unit.kind !== "subdivision") break;
    names.unshift(unit.name);
    unitId = unit.parent_id;
  }
  return names;
};
const administrativeContextByMention = new Map();
for (const row of db.prepare(`
  SELECT links.mention_id, links.context_key, links.display_label, units.id AS unit_id,
    CASE WHEN units.kind='subdivision' THEN COALESCE(units.label,units.name) ELSE units.name END AS name, units.label
  FROM mention_administrative_units AS links
  JOIN administrative_units AS units ON units.id = links.administrative_unit_id
  ORDER BY links.rowid
`).all()) {
  const context = administrativeContextByMention.get(row.mention_id) ?? {};
  if (row.context_key === "subdivision") {
    const subdivisions = context.subdivision ?? [];
    if (!subdivisions.includes(row.name)) subdivisions.push(row.name);
    context.subdivision = subdivisions;
    const paths = context.subdivision_paths ?? [];
    paths.push(administrativeUnitPath(row.unit_id));
    context.subdivision_paths = paths;
    if (row.display_label) {
      context.subdivision_labels ??= {};
      context.subdivision_labels[row.name] = row.display_label;
    }
  } else {
    context[row.context_key] = row.name;
  }
  const label = row.context_key === "subdivision" ? row.label : row.display_label ?? row.label;
  if (label) context[`${row.context_key}_label`] = label;
  administrativeContextByMention.set(row.mention_id, context);
}
const landCategoriesByMention = new Map();
export const fragmentAdministrativeContexts = new Map();
for (const row of db.prepare(`
  SELECT links.fragment_id, links.context_key, units.id,
    CASE WHEN units.kind='subdivision' THEN COALESCE(units.label,units.name) ELSE units.name END AS name, units.label
  FROM fragment_administrative_units AS links
  JOIN administrative_units AS units ON units.id=links.administrative_unit_id
  ORDER BY links.rowid
`).all()) {
  const context = fragmentAdministrativeContexts.get(row.fragment_id) ?? {};
  if (row.context_key === "subdivision") {
    context.subdivision ??= [];
    context.subdivision.push(row.name);
    context.subdivision_paths ??= [];
    context.subdivision_paths.push(administrativeUnitPath(row.id));
  } else {
    context[row.context_key] = row.name;
  }
  if (row.label) context[`${row.context_key}_label`] = row.label;
  fragmentAdministrativeContexts.set(row.fragment_id,context);
}
for (const row of db.prepare(`
  SELECT category.mention_id, category.position, category.code, category.label, category.display_period,
    owner.name AS owner_name
  FROM mention_land_categories AS category
  LEFT JOIN mention_land_category_owners AS category_owner
    ON category_owner.mention_id = category.mention_id
    AND category_owner.land_category_position = category.position
  LEFT JOIN land_owners AS owner ON owner.id = category_owner.land_owner_id
  ORDER BY category.mention_id, category.position, category_owner.position
`).all()) {
  const categories = landCategoriesByMention.get(row.mention_id) ?? [];
  let category = categories.find((item) => item.position === row.position);
  if (!category) {
    category = {
      position: row.position, code: row.code, label: row.label,
      display_period: row.display_period, owners: []
    };
    categories.push(category);
  }
  if (row.owner_name) category.owners.push(row.owner_name);
  landCategoriesByMention.set(row.mention_id, categories);
}

export const books = db.prepare("SELECT * FROM books ORDER BY rowid").all().map((row) => {
  const { title: _legacyTitle, card_title: _legacyCardTitle, ...rawBook } = parseRaw(row.raw_json);
  return {
  ...rawBook,
  id: row.id, full_title: row.full_title,
  short_title: row.short_title,
  year: row.year, archive_reference: row.archive_reference,
  publication_reference: row.publication_reference
  };
});
export const supplementarySources = db.prepare(`
  SELECT id, year, short_title, full_title, archive_reference
  FROM supplementary_sources ORDER BY year, id
`).all();
export const supplementaryPlaceMentions = Map.groupBy(db.prepare(`
  SELECT mentions.*, sources.year, sources.short_title
  FROM supplementary_place_mentions AS mentions
  JOIN supplementary_sources AS sources ON sources.id = mentions.source_id
  ORDER BY sources.year, mentions.source_id, mentions.source_anchor
`).all(), (mention) => mention.place_id);
export const supplementaryChurchMentions = Map.groupBy(db.prepare(`
  SELECT mentions.*, sources.year, sources.short_title
  FROM supplementary_church_mentions AS mentions
  JOIN supplementary_sources AS sources ON sources.id = mentions.source_id
  ORDER BY sources.year, mentions.source_id, mentions.source_anchor
`).all(), (mention) => mention.church_id);
export const fragments = db.prepare("SELECT * FROM fragments ORDER BY book_id, position").all().map((row) => ({
  ...parseRaw(row.raw_json),
  id: row.id, book_id: row.book_id, source_heading_id: row.source_heading_id, folio: row.folio,
  order: row.position, link_target_id: row.link_target_id
}));
export const places = db.prepare(`
  SELECT places.*, place_types.label AS type_label, place_statuses.label AS status_label
  FROM places
  JOIN place_types ON place_types.code = places.type_code
  JOIN place_statuses ON place_statuses.code = places.status_code
  ORDER BY places.rowid
`).all().map((row) => ({
  id: row.id, name: row.name, name_origin: row.name_origin,
  type: { code: row.type_code, label: row.type_label },
  status: { code: row.status_code, label: row.status_label },
  name_variants: placeNames.get(row.id) ?? [],
  name_states: nameStatesByPlace.get(row.id) ?? []
}));
export const mentions = db.prepare("SELECT * FROM mentions ORDER BY rowid").all().map((row) => ({
  id: row.id, place_id: row.place_id, fragment_id: row.fragment_id,
  match_reliability: row.match_reliability,
  match_reason: row.match_reason,
  source_name: row.source_name,
  historical_name_override: row.historical_name_override,
  source_context: {
    ...(administrativeContextByMention.get(row.id) ?? {}),
    land_categories: landCategoriesByMention.get(row.id) ?? []
  }
}));
export const locations = {
  type: "FeatureCollection",
  features: db.prepare(`
    SELECT place_id, longitude, latitude, location_note
    FROM place_geometries
    ORDER BY place_id
  `).all().map((row) => ({
    type: "Feature",
    geometry: { type: "Point", coordinates: [row.longitude, row.latitude] },
    properties: { place_id: row.place_id, location_note: row.location_note }
  }))
};
export const churches = db.prepare(`
  SELECT churches.*, geometries.longitude, geometries.latitude
  FROM churches
  LEFT JOIN church_geometries AS geometries ON geometries.church_id = churches.id
  ORDER BY churches.rowid
 `).all();
export const churchSources = db.prepare(`
  SELECT
    church_sources.church_id,
    fragments.id AS fragment_id,
    books.id AS book_id,
    books.short_title AS source_title,
    books.year AS source_year,
    fragments.id AS source_anchor
  FROM church_sources
  JOIN fragments ON fragments.id = church_sources.fragment_id
  JOIN books ON books.id = fragments.book_id
  ORDER BY church_sources.church_id, CAST(books.year AS INTEGER), fragments.position, church_sources.rowid
`).all();
export const bookDocuments = new Map(db.prepare(`
  SELECT book_id, html FROM book_documents
`).all().map((row) => [row.book_id, row.html]));

db.close();
