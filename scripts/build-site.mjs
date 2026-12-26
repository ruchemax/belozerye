import { access, mkdir, readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { books, supplementarySources, supplementaryPlaceMentions, supplementaryChurchMentions, fragments, places, mentions, locations, churches, churchSources, bookDocuments, fragmentAdministrativeContexts } from "./load-database.mjs";
import { loadBookUpdates } from "./book-updates.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const checkOnly = process.argv.includes("--check");
const siteUrl = process.env.SITE_URL ?? "https://belozersky.uezd.workers.dev";
const devImageryEnabled = process.argv.includes("--dev-imagery") && process.env.DEV_IMAGERY_ENABLED !== "false";
const yandexKeyFile = await readFile(path.join(root, ".я"), "utf8");
const yandexMapsApiKey = yandexKeyFile.trim().replace(/^(?:YANDEX_MAPS_API_KEY|apikey)\s*[:=]\s*/iu, "");
if (!yandexMapsApiKey) throw new Error("Добавьте ключ Tiles API Яндекса в файл .я.");

const template = await readFile(path.join(root, "templates/place-page.html"), "utf8");
const homeTemplate = await readFile(path.join(root, "templates/home-page.html"), "utf8");
const sourcesTemplate = await readFile(path.join(root, "templates/sources-page.html"), "utf8");
const updatesTemplate = await readFile(path.join(root, "templates/updates-page.html"), "utf8");
const bookUpdatesStyles = await readFile(path.join(root, "templates/book-updates.css"), "utf8");
const bookTypographyStyles = await readFile(path.join(root, "templates/book-typography.css"), "utf8");
const bookTypographyRevision = createHash("sha256").update(bookTypographyStyles).digest("hex").slice(0, 12);
const siteHeaderTemplate = await readFile(path.join(root, "templates/site-header.html"), "utf8");
const siteHeaderStyles = await readFile(path.join(root, "templates/site-header.css"), "utf8");
const mapLinkNavigation = await readFile(path.join(root, "templates/map-link-navigation.js"), "utf8");
const mapPageTemplate = await readFile(path.join(root, "templates/map-page.html"), "utf8");
const mapMarkerSettings = await readFile(path.join(root, "templates/map-marker-settings.js"), "utf8");
const yandexMapTemplate = await readFile(path.join(root, "templates/yandex-map.js"), "utf8");
const notFoundTemplate = await readFile(path.join(root, "templates/not-found.html"), "utf8");
const bookReadingPositionScript = await readFile(path.join(root, "templates/book-reading-position.js"), "utf8");
const bookRefreshScript = await readFile(path.join(root, "templates/book-refresh.js"), "utf8");
const bookContentsScript = await readFile(path.join(root, "templates/book-contents.js"), "utf8");
const bookRendererRevision = createHash("sha256")
  .update(await readFile(fileURLToPath(import.meta.url)))
  .update(siteHeaderTemplate).update(siteHeaderStyles)
  .update(bookReadingPositionScript).update(bookRefreshScript).update(bookContentsScript).digest("hex");
const responseHeaders = await readFile(path.join(root, "templates/headers.txt"), "utf8");
const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const decodeHtml = (value) => String(value)
  .replaceAll("&nbsp;", " ")
  .replaceAll("&amp;", "&")
  .replaceAll("&lt;", "<")
  .replaceAll("&gt;", ">")
  .replaceAll("&quot;", '"')
  .replaceAll("&#39;", "'");
const plainText = (value) => decodeHtml(String(value)
  .replace(/<span\b[^>]*class="[^"]*\bpage-mark\b[^"]*"[^>]*>[\s\S]*?<\/span>/giu, "")
  .replace(/<[^>]+>/gu, " ")
  .replace(/\s+/gu, " ")
  .trim());
const cleanFragmentHtml = (value) => String(value)
  .trim()
  .replace(/\sdata-astro-cid-[a-z0-9-]+(?:="[^"]*")?/giu, "")
  .replace(/^<div\b[^>]*class="[^"]*\bvillage-lines\b[^"]*"[^>]*>([\s\S]*?)<\/div>$/iu, "$1")
  .replace(/<div\b[^>]*class="[^"]*\brecord-body\b[^"]*"[^>]*>([\s\S]*?)<\/div>/giu, "$1")
  .trim();
const byId = (items, label) => {
  const result = new Map();
  for (const item of items) {
    if (!item.id || result.has(item.id)) throw new Error(`Некорректный или повторяющийся ID в ${label}: ${item.id}`);
    result.set(item.id, item);
  }
  return result;
};

const booksById = byId(books, "books.json");
const bookUpdateEntries = await loadBookUpdates(root, books, supplementarySources);
const latestBookUpdates = new Map();
for (const entry of bookUpdateEntries) {
  if (!latestBookUpdates.has(entry.book.id)) latestBookUpdates.set(entry.book.id, entry.date);
}
const fragmentsById = byId(fragments, "fragments.json");
const bookRevisions = new Map(books.map((book) => [book.id, createHash("sha256").update(JSON.stringify({
  renderer: bookRendererRevision,
  book,
  updated: latestBookUpdates.get(book.id),
  document: bookDocuments.get(book.id),
  fragments: fragments.filter((fragment) => fragment.book_id === book.id),
  mentions: mentions.filter((mention) => fragmentsById.get(mention.fragment_id)?.book_id === book.id),
  churchSources: churchSources.filter((source) => source.book_id === book.id),
  churches: churches.map(({ id }) => id)
})).digest("hex").slice(0, 12)]));
const placesById = byId(places, "places.json");
const churchSourcesByChurchId = new Map();
for (const source of churchSources) {
  const sources = churchSourcesByChurchId.get(source.church_id) ?? [];
  sources.push(source);
  churchSourcesByChurchId.set(source.church_id, sources);
}
const churchesByLocationPlaceId = new Map();
byId(churches, "churches.json");
for (const church of churches) {
  if (!church.location_place_id) continue;
  const linkedChurches = churchesByLocationPlaceId.get(church.location_place_id) ?? [];
  linkedChurches.push(church);
  churchesByLocationPlaceId.set(church.location_place_id, linkedChurches);
}
const mentionsById = byId(mentions, "mentions.json");

for (const book of books) {
  if (!book.full_title || !book.short_title || !book.year) throw new Error(`В книге ${book.id} не заполнены full_title, short_title или year.`);
}

if (locations.type !== "FeatureCollection" || !Array.isArray(locations.features)) {
  throw new Error("locations.geojson должен быть коллекцией FeatureCollection.");
}

for (const fragment of fragments) {
  if (!booksById.has(fragment.book_id)) throw new Error(`Фрагмент ${fragment.id} ссылается на неизвестную книгу.`);
}

const bookHtmlByPath = new Map();
const mentionsByFragment = new Map();
const escapeHtml = (value) => String(value)
  .replaceAll("&", "&amp;")
  .replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;")
  .replaceAll('"', "&quot;")
  .replaceAll("'", "&#39;");
const bookLayoutStyle = `<style id="book-layout-style">
.document-body {
  /* Shared book rhythm. Change these values once to update every book. */
  --book-h1-margin-before: 1rem;
  --book-h1-margin-after: .5rem;
  --book-h1-indent: 0rem;
  --book-h2-margin-before: 1rem;
  --book-h2-margin-after: .5rem;
  --book-h2-indent: 1rem;
  --book-h3-margin-before: 2.25rem;
  --book-h3-margin-after: .85rem;
  --book-h3-indent: 2rem;
  --book-prose-margin-before: .5rem;
  --book-prose-margin-after: 0rem;
  --book-prose-indent: 2rem;
}
.document-body :is(a.place-title-link, a.place-name, a.church-fragment-link, a[href*="/churches/"]) {
  color: #9a3412 !important;
  text-decoration-line: underline !important;
  text-decoration-color: rgba(154, 52, 18, .55) !important;
  text-decoration-thickness: 1px !important;
  text-underline-offset: .14em !important;
}
.document-body :is(a.place-title-link, a.place-name, a.church-fragment-link, a[href*="/churches/"]):hover,
.document-body :is(a.place-title-link, a.place-name, a.church-fragment-link, a[href*="/churches/"]):focus-visible {
  color: #7c2d12 !important;
  text-decoration-color: currentColor !important;
}
.document-body .place-mention {
  font-size: 1.0625rem;
  font-weight: 600;
}
.document-body .page-mark {
  color: #2563eb !important;
  font-size: .9375rem !important;
  font-style: italic !important;
  font-weight: 400 !important;
  white-space: nowrap !important;
}
.document-body :is(a.place-mention, a.place-title-link) > .page-mark {
  display: inline-block;
  text-decoration: none !important;
}
.document-body .book-place-location {
  display: inline-block;
  width: .9em;
  height: 1em;
  margin-inline-start: .2em;
  vertical-align: -.15em;
  color: #9a3412;
  line-height: 1;
  text-indent: 0;
}
.document-body .book-place-location svg {
  display: block;
  width: 100%;
  height: 100%;
}
.document-body .heading-with-prose { display: inline !important; }
.document-body .heading-with-prose::after { content: " " !important; }
.document-body .heading-with-prose + .heading-continuation { display: inline !important; }
.document-body .primary-heading-prose-flow {
  margin-block: var(--book-h1-margin-before) var(--book-h1-margin-after);
  padding-inline-start: var(--book-prose-indent);
  text-indent: calc(-1 * var(--book-prose-indent));
}
.document-body .primary-heading-prose-flow > h1 {
  display: inline !important;
  margin: 0 !important;
}
.document-body .primary-heading-prose-flow > h1::after { content: " " !important; }
.document-body .primary-heading-prose-flow > .heading-continuation {
  display: inline !important;
  margin: 0 !important;
  padding: 0 !important;
}
.document-body h1:not(.place-heading) {
  margin-block: var(--book-h1-margin-before) var(--book-h1-margin-after) !important;
  margin-inline: var(--book-h1-indent) 0 !important;
}
.document-body h2 {
  margin-block: var(--book-h2-margin-before) var(--book-h2-margin-after) !important;
  margin-inline: var(--book-h2-indent) 0 !important;
  font-weight: 600 !important;
}
.document-body h3:not(.place-heading) {
  margin-block: var(--book-h3-margin-before) var(--book-h3-margin-after) !important;
  margin-inline: var(--book-h3-indent) 0 !important;
}
.document-body .place-record > h4 {
  margin-block: var(--book-prose-margin-before) var(--book-prose-margin-after) !important;
  margin-inline: 0 !important;
  padding: 0 !important;
  color: #9a3412 !important;
  font-weight: 600 !important;
  line-height: 1.65 !important;
  text-align: justify !important;
  text-indent: 0 !important;
}
.document-body .place-record > h4.place-heading {
  font-size: 1.0625rem !important;
}
.document-body :is(h1, h2, h3):not(.place-heading) > .heading-toggle {
  position: static;
  margin: 0 .3rem 0 0;
}
.document-body .heading-row {
  margin-block: var(--book-h2-margin-before) var(--book-h2-margin-after) !important;
  margin-inline: var(--book-h2-indent) 0 !important;
}
.document-body .heading-row h2 {
  margin: 0 !important;
}
.document-body .heading-note-flow > h2 {
  display: inline !important;
}
.document-body a[href*="/churches/"] {
  text-decoration: none;
}
.document-body a[href*="/churches/"]:hover,
.document-body a[href*="/churches/"]:focus-visible,
.document-body .church-fragment-link:hover,
.document-body .church-fragment-link:focus-visible {
  text-decoration: underline;
  text-decoration-color: #9a3412;
  text-underline-offset: .14em;
}
.document-body .inline-place-source {
  display: contents !important;
}
.document-body .record,
.document-body .place-record {
  margin: 1rem 0 0 !important;
  padding-left: var(--book-prose-indent) !important;
  line-height: 1.65 !important;
  text-align: justify !important;
}
.document-body :is(.record, .place-record) :is(.record, .place-record) {
  padding-left: 0 !important;
}
.document-body .record-source-note + .record-heading-line {
  margin-top: 1rem !important;
}
.document-body .record-body,
.document-body .village-lines { margin: 0 !important; padding: 0 !important; }
.document-body .record-prose,
.document-body .record-body > p,
.document-body .place-record > p {
  margin-block: var(--book-prose-margin-before) var(--book-prose-margin-after) !important;
  margin-inline: 0 !important;
  padding: 0 !important;
  text-indent: 0 !important;
  line-height: 1.65 !important;
  text-align: justify !important;
}
.document-body :is(.record, .place-record) h1:not(.place-heading) {
  margin-inline-start: calc(var(--book-h1-indent) - var(--book-prose-indent)) !important;
}
.document-body :is(.record, .place-record) h2:not(.place-heading) {
  margin-inline-start: calc(var(--book-h2-indent) - var(--book-prose-indent)) !important;
}
.document-body :is(.record, .place-record) h3:not(.place-heading) {
  margin-inline-start: calc(var(--book-h3-indent) - var(--book-prose-indent)) !important;
}
.document-body .church-source-fragment > .church-source-lead,
.document-body .church-source-fragment > .closing-church {
  padding: 0 !important;
  text-align: justify !important;
  text-indent: 0 !important;
  color: #33281f !important;
  font-size: .9375rem !important;
  font-weight: 400 !important;
  line-height: 1.65 !important;
}
.document-body .church-source-fragment > .church-source-lead {
  margin: 0 !important;
}
.document-body .church-source-fragment > .closing-church {
  margin: .5rem 0 0 !important;
}
.document-body .church-source-fragment > .church-source-lead a {
  color: #9a3412 !important;
  font-weight: 600 !important;
  font-style: italic;
}
/* Keep the contents rhythm identical across books with different source CSS. */
.contents-heading {
  margin: 0 0 1rem !important;
  line-height: 1.25 !important;
}
#document-contents,
#document-contents .toc-children {
  display: grid !important;
  grid-auto-rows: max-content !important;
  row-gap: 0 !important;
  margin: 0 !important;
  padding-block: 0 !important;
}
#document-contents .contents-entry {
  display: grid !important;
  grid-template-columns: 1.1em minmax(0, 1fr) !important;
  column-gap: .3rem !important;
  align-items: start !important;
  min-height: 0 !important;
  margin: 0 0 .35rem !important;
  padding-block: 0 !important;
  line-height: 1.5 !important;
}
#document-contents .contents-entry[hidden] { display: none !important; }
#document-contents[hidden],
#document-contents .toc-children[hidden] { display: none !important; }
#document-contents .contents-entry > * { margin-block: 0 !important; }
#document-contents .contents-entry::before { content: none !important; }
#document-contents .contents-link {
  grid-column: 2 !important;
  grid-row: 1 !important;
}
#document-contents .contents-link:has(.contents-label-flow) {
  display: flex;
  align-items: flex-end;
  gap: .4em;
  text-decoration: none !important;
}
.contents-label-flow { flex: 1 1 auto; min-width: 0; overflow: clip; }
.contents-label { overflow-wrap: anywhere; text-decoration: underline; }
.contents-leader {
  display: inline-block;
  position: relative;
  width: 0;
}
.contents-leader::after {
  content: "";
  position: absolute;
  inset-inline-start: .4em;
  inset-block-end: -.14em;
  width: 100vw;
  border-bottom: 2px dotted currentColor;
  opacity: .55;
}
.contents-folio {
  flex: 0 0 auto;
  white-space: nowrap;
  font-style: italic;
  text-decoration: underline;
}
#document-contents .contents-level-toggle {
  grid-column: 1 !important;
  grid-row: 1 !important;
  margin: 0 !important;
  width: 1.1em !important;
}
#document-contents .contents-level-2 { padding-left: 1rem !important; }
#document-contents .contents-level-3 { padding-left: 2rem !important; }
#document-contents .contents-level-4 { padding-left: 3rem !important; }
#document-contents .contents-entry.contents-level-1 {
  margin-top: 0 !important;
}
.book-section-controls {
  display: flex;
  gap: .15rem;
  margin-block: 0 .75rem;
}
.book-section-controls button {
  display: grid;
  place-items: center;
  width: 1.5rem;
  height: 1.5rem;
  padding: 0;
  border: 1px solid currentColor;
  border-radius: 0;
  color: #9a3412;
  background: transparent;
  cursor: pointer;
}
.book-section-controls button::before,
.book-section-controls button[data-section-action="expand"]::after {
  content: "";
  grid-area: 1 / 1;
  width: .65rem;
  height: 2px;
  border-radius: 1px;
  background: currentColor;
}
.book-section-controls button[data-section-action="expand"]::after { transform: rotate(90deg); }
.book-section-controls button:hover,
.book-section-controls button:focus-visible { background: rgba(154, 52, 18, .09); }
.book-section-controls button:active { background: rgba(154, 52, 18, .16); }
.book-section-controls button:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }
</style>`;
const churchHighlightStyle = `<style id="church-name-highlight-style">
.church-name-highlight {
  color: #9a3412;
  font-weight: 600;
  font-style: italic;
  text-decoration-line: underline;
  text-decoration-color: rgba(154, 52, 18, .55);
  text-decoration-thickness: 1px;
  text-underline-offset: .12em;
}
.document-body a.church-fragment-link.continuous-church-link {
  text-decoration-line: none !important;
}
.document-body a.church-fragment-link.continuous-church-link .page-mark {
  display: inline-block !important;
  text-decoration-line: none !important;
}
.document-body #\\30 005-0001-heading {
  display: inline;
  white-space: normal !important;
  overflow-wrap: anywhere;
}
.document-body #\\30 005-0001-heading + .church-description {
  display: inline;
  margin: 0;
  padding: 0;
  color: #33281f;
  font-size: inherit;
  font-weight: 400;
  line-height: inherit;
}
/* Primary headings outside a record keep the same safe inset as the first heading. */
.document-body > h1.primary-section-heading {
  margin-inline-start: var(--book-prose-indent) !important;
}
.document-body #folios-547-561 {
  display: inline !important;
  margin-block: 0 !important;
}
.document-body #folios-547-561 + .record-prose {
  display: inline !important;
  margin: 0 !important;
  padding: 0 !important;
  text-indent: 0 !important;
}
.document-body #folios-547-561 + .record-prose::before { content: " "; }
.document-body #krushkova-record {
  display: inline;
  margin: 0;
  padding: 0;
}
.document-body #krushkova-record::after { content: " "; }
.document-body #vacant-lands {
  display: inline;
  padding: 0;
}
.document-body #vacant-lands::after { content: " "; }
.document-body h2#\\30 005-0201-place-001 {
  display: inline !important;
}
.document-body h2#\\30 005-0201-place-001 + .village-lines {
  display: inline !important;
}
.document-body h2#\\30 005-0201-place-001 + .village-lines > .inline-continuation {
  display: inline !important;
  margin: 0 !important;
}
.document-body h2#\\30 005-0201-place-001 + .village-lines > .inline-continuation::before {
  content: " ";
}
.document-body #\\30 005-0201 .place-record > h2 {
  margin-inline-start: calc(var(--book-h2-indent) - var(--book-prose-indent)) !important;
  font-size: 1.15rem;
}
.document-body #\\30 005-0201 .place-record > h2 > .heading-toggle {
  position: static;
  margin: 0 .3rem 0 0;
}
.document-body #\\30 005-0201 .place-record > h2 > .place-title {
  text-decoration: none !important;
}
.document-body #\\30 005-0201 .place-record > h2 > .source-record-number {
  font-size: inherit;
  font-weight: inherit;
}
.document-body .heading-row:has(+ #\\30 005-0035),
.document-body #\\30 005-0035 {
  display: contents;
}
.document-body .heading-row:has(+ #\\30 005-0035) .heading-connector::after {
  content: " ";
}
.document-body .staraya-continuous-record {
  margin-block-start: var(--book-h1-margin-before);
  padding-inline-start: var(--book-prose-indent);
  text-indent: calc(var(--book-h1-indent) - var(--book-prose-indent));
}
.document-body #\\30 005-0035 .village-lines > p:not(:first-child) {
  text-indent: 0;
}
.document-body .plain-heading-text {
  color: #33281f !important;
  font-size: 1rem;
  font-weight: 400;
}
.document-body .no-indent { text-indent: 0 !important; }
.document-body .first-line-indent { text-indent: var(--book-prose-indent) !important; }
.document-body .summary-section-start {
  margin-block-start: 1rem !important;
  margin-block-end: 0 !important;
}
.document-body .ordinary-text-spacing {
  margin-block: 0 !important;
  line-height: 1.65 !important;
}
.document-body .uniform-prose-indent {
  padding-inline-start: var(--book-prose-indent) !important;
  text-indent: 0 !important;
}
.document-body .summary-hanging-flow {
  display: block !important;
  margin: 0 !important;
  padding-inline-start: var(--book-prose-indent) !important;
  text-indent: calc(-1 * var(--book-prose-indent)) !important;
}
.document-body #folios-547-561-summary-old-empty-villages {
  display: inline !important;
  margin: 0 !important;
  margin-inline-start: var(--book-h2-indent) !important;
  padding: 0 !important;
}
.document-body #folios-547-561-summary-old-empty-villages::after { content: none; }
.document-body #folios-547-561-summary-old-empty-villages + .summary-paragraph {
  display: inline !important;
  margin: 0 !important;
  padding: 0 !important;
  text-indent: 0 !important;
}
.document-body #folios-547-561-place-48 > .group-heading {
  margin-block: var(--book-prose-margin-before) var(--book-prose-margin-after) !important;
  margin-inline-start: var(--book-h2-indent) !important;
  margin-inline-end: 0 !important;
  padding: 0 !important;
  color: #9a3412 !important;
  font-weight: 600 !important;
  line-height: 1.65 !important;
}
.document-body .place-record.no-newline-first > .village-lines { display: contents !important; }
.document-body .place-record.no-newline-first > :is(.place-heading, .record-owner-heading) { display: inline !important; margin: 0 !important; padding: 0 !important; }
.document-body h2#\\30 005-0092-heading,
.document-body h2#\\30 005-0110-heading {
  position: relative !important;
  inset-inline-start: calc(var(--book-h2-indent) - var(--book-prose-indent)) !important;
  margin-inline-end: calc(var(--book-h2-indent) - var(--book-prose-indent)) !important;
}
.document-body .place-record.no-newline-first > .place-heading::after,
.document-body .place-record.no-newline-first > .record-owner-heading::after { content: " "; }
.document-body .place-record.no-newline-first > .village-lines > p.inline-continuation {
  display: inline !important;
  margin: 0 !important;
  text-indent: 0 !important;
}
.document-body #\\30 005-0043-heading .place-title-link { color: #9a3412 !important; }
.document-body #\\30 005-0043 {
  margin-left: 0 !important;
  padding-left: 0 !important;
  text-align: justify !important;
}
.document-body #\\30 005-0043-heading { margin-left: 0 !important; }
.document-body #\\30 005-0043 > p { text-align: justify !important; }
.document-body h3#\\30 001-0100-heading { font-size: .9375rem !important; }
.document-body { text-align: justify !important; }
.book-full-title { margin: 0 0 1rem; color: #33281f; font-size: .9375rem; line-height: 1.5; text-align: justify; }
.book-bibliography { margin: 0 0 1rem; color: #000; font-size: .875rem; line-height: 1.625; text-align: justify; }
.book-bibliography .book-reference { margin: 0 0 .5rem; color: #000 !important; }
.book-reference-label { color: #000; font-weight: 600; }
.book-bibliography a { color: #000 !important; text-decoration: none; }
.book-bibliography a:hover { text-decoration: underline; text-underline-offset: 2px; }
</style>`;
const churchHighlightScript = `<script id="church-name-highlight-script">
(() => {
  const root = document.querySelector(".document-body");
  if (!root) return;
  const villageGroupId = "body-folios-547-561-place-48";
  const villageGroup = document.getElementById(villageGroupId);
  const villageGroupButton = [...document.querySelectorAll("[aria-controls]")].find((button) => button.getAttribute("aria-controls") === villageGroupId);
  if (villageGroup && villageGroupButton) {
    villageGroupButton.addEventListener("click", () => {
      const expanded = villageGroupButton.getAttribute("aria-expanded") === "true";
      villageGroupButton.setAttribute("aria-expanded", String(!expanded));
      villageGroupButton.setAttribute("aria-label", expanded ? "\u0420\u0430\u0437\u0432\u0435\u0440\u043d\u0443\u0442\u044c \u043f\u043e\u0434\u0440\u0430\u0437\u0434\u0435\u043b" : "\u0421\u0432\u0435\u0440\u043d\u0443\u0442\u044c \u043f\u043e\u0434\u0440\u0430\u0437\u0434\u0435\u043b");
      villageGroup.hidden = expanded;
    });
    const revealVillageGroup = () => {
      let targetId = location.hash.slice(1);
      try { targetId = decodeURIComponent(targetId); } catch {}
      const target = document.getElementById(targetId);
      if (target && villageGroup.contains(target) && villageGroup.hidden) {
        villageGroup.hidden = false;
        villageGroupButton.setAttribute("aria-expanded", "true");
        villageGroupButton.setAttribute("aria-label", "\u0421\u0432\u0435\u0440\u043d\u0443\u0442\u044c \u043f\u043e\u0434\u0440\u0430\u0437\u0434\u0435\u043b");
      }
    };
    window.addEventListener("hashchange", revealVillageGroup);
    revealVillageGroup();
  }
  const starayaSection = document.getElementById("0005-0035");
  const starayaHeadingRow = starayaSection?.previousElementSibling;
  if (starayaHeadingRow?.classList.contains("heading-row")) {
    const continuousRecord = document.createElement("div");
    continuousRecord.className = "staraya-continuous-record";
    starayaHeadingRow.before(continuousRecord);
    continuousRecord.append(starayaHeadingRow, starayaSection);
  }
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const parent = node.parentElement;
      return parent && !parent.closest("script, style, .church-name-highlight") && /(?<!\\p{L})церковь(?=[^\\p{L}]|$)/iu.test(node.nodeValue)
        ? NodeFilter.FILTER_ACCEPT
        : NodeFilter.FILTER_REJECT;
    }
  });
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const node of nodes) {
    const text = node.nodeValue;
    const expression = /(?<!\\p{L})церковь(?=[^\\p{L}]|$)[^,.]{0,180}/giu;
    let match;
    let cursor = 0;
    const fragment = document.createDocumentFragment();
    while ((match = expression.exec(text))) {
      fragment.append(text.slice(cursor, match.index));
      const highlight = document.createElement("span");
      highlight.className = "church-name-highlight";
      highlight.textContent = match[0].trimEnd();
      fragment.append(highlight, match[0].slice(highlight.textContent.length));
      cursor = expression.lastIndex;
    }
    if (cursor > 0) {
      fragment.append(text.slice(cursor));
      node.replaceWith(fragment);
    }
  }
})();
</script>`;
const addContentsLevelToggles = (html) => {
  html = html.replace(/if \(contentsPanel\) \{[\s\S]*?\n\}\n(?=if \(documentBody\))/u, "");
  const entryPattern = /<div\b(?=[^>]*\bdata-contents-entry\b)(?=[^>]*\bdata-contents-level="(\d+)")[^>]*>[\s\S]*?<\/div>/gu;
  const entries = [...html.matchAll(entryPattern)].map((match) => ({
    start: match.index,
    end: match.index + match[0].length,
    level: Number(match[1]),
    html: match[0],
  }));
  let result = html;
  for (let index = entries.length - 1; index >= 0; index -= 1) {
    const entry = entries[index];
    if (/\bdata-contents-key="0005-0201-place-003"/u.test(entry.html)) continue;
    if (entry.html.includes("data-contents-level-toggle")) continue;
    const hasChildren = entries.slice(index + 1).some((candidate, offset, following) => {
      const boundary = following.findIndex((next) => next.level <= entry.level);
      const end = boundary === -1 ? following.length : boundary;
      return offset < end && candidate.level > entry.level;
    });
    if (!hasChildren) continue;
    const scope = entry.html.match(/data-astro-cid-[\w-]+/u)?.[0] ?? "";
    const toggle = `<button type="button" class="heading-toggle contents-level-toggle" aria-expanded="true" aria-label="\u0421\u0432\u0435\u0440\u043d\u0443\u0442\u044c \u043f\u043e\u0434\u0440\u0430\u0437\u0434\u0435\u043b\u044b" data-contents-level-toggle ${scope}><span class="heading-toggle-icon" aria-hidden="true" ${scope}>\u25BE</span></button>`;
    const next = entry.html.replace(/(<div\b[^>]*>)/u, `$1${toggle}`);
    result = result.slice(0, entry.start) + next + result.slice(entry.end);
    const delta = next.length - entry.html.length;
    for (let later = index + 1; later < entries.length; later += 1) {
      entries[later].start += delta;
      entries[later].end += delta;
    }
  }
  const collapsedGroups = new Set();
  let insideFirstLevel = false;
  result = result.replace(entryPattern, (entry, level) => {
    if (Number(level) === 1) {
      insideFirstLevel = /<button\b(?![^>]*\baria-controls=)[^>]*\bdata-contents-level-toggle\b/u.test(entry);
      return entry.replace(/<button\b[^>]*\bdata-contents-level-toggle\b[^>]*>/u, (button) => {
        const controlledId = button.match(/aria-controls="([^"]+)"/u)?.[1];
        if (controlledId) collapsedGroups.add(controlledId);
        return button.replace(/aria-expanded="[^"]*"/u, 'aria-expanded="false"')
          .replace(/aria-label="[^"]*"/u, 'aria-label="Показать подразделы"');
      });
    }
    return insideFirstLevel ? entry.replace(/^<div\b/u, "<div hidden") : entry;
  });
  result = result.replace(/<div\b[^>]*\bid="([^"]+)"[^>]*>/gu, (opening, id) =>
    collapsedGroups.has(id) && !/\bhidden(?:\s|=|>)/u.test(opening)
      ? opening.replace(/^<div\b/u, "<div hidden") : opening);
  return result.replace("</body>", `<script id="book-contents-script">${bookContentsScript}</script></body>`);
};
const syncContentsWithHeadings = (html) => {
  const headings = new Map([...html.matchAll(/<h[1-6]\b[^>]*\bid="([^"]+)"[^>]*>([\s\S]*?)<\/h[1-6]>/gu)]
    .map(([, id, content]) => [id, content
      .replace(/<button\b[^>]*>[\s\S]*?<\/button>/gu, "")
      .replace(/<span\b[^>]*class="[^"]*\b(?:page-mark|heading-inline-prose|book-place-location)\b[^"]*"[^>]*>[\s\S]*?<\/span>/gu, "")
      .replace(/<[^>]+>/gu, "").replace(/\s+/gu, " ").trim()]));
  return html.replace(/(<a\b(?=[^>]*\bclass="[^"]*\bcontents-link\b)[^>]*\bhref="#([^"]+)"[^>]*>)[\s\S]*?(<\/a>)/gu,
    (link, opening, id, closing) => headings.has(id) ? opening + headings.get(id) + closing : link);
};
const formatContentsLabels = (html, { capitalize = false } = {}) => html.replace(
  /<div\b(?=[^>]*\bdata-contents-entry\b)[^>]*>[\s\S]*?<\/div>/gu,
  (contentsEntry) => contentsEntry
    .replace(/<span\b(?=[^>]*\bclass="[^"]*\b(?:page-mark|heading-comma)\b)[^>]*>[\s\S]*?<\/span>/giu, "")
    .replace(/,+(\s*<\/div>)$/iu, "$1")
    .replace(
      /<a\b(?=[^>]*\bclass="[^"]*\bcontents-link\b)[^>]*>([\s\S]*?)<\/a>/gu,
      (entry, label) => {
        const trimmedLabel = label.replace(/[,.]+(?=(?:\s*<\/[a-z][^>]*>)*\s*$)/iu, "");
        const formattedLabel = capitalize
          ? trimmedLabel.replace(/^((?:<[^>]+>|&[\w#]+;|[^\p{L}<&])*)(\p{L})/u,
            (_match, prefix, letter) => prefix + letter.toLocaleUpperCase("ru-RU"))
          : trimmedLabel;
        return `<a${entry.slice(2, entry.indexOf(">"))}>${formattedLabel}</a>`;
      }
    )
);
const addContentsFolios = (html, bookFragments) => {
  const marks = [...html.matchAll(
    /<span\b[^>]*class="[^"]*\bpage-mark\b[^"]*"[^>]*>\(л\.\s*([^)]+)\)<\/span>/giu
  )];
  const foliosByAnchor = new Map();
  for (const fragment of bookFragments) {
    if (!fragment.folio) continue;
    foliosByAnchor.set(fragment.id, fragment.folio);
    foliosByAnchor.set(fragment.source_heading_id, fragment.folio);
  }
  for (const heading of html.matchAll(/<h([1-6])\b[^>]*\bid="([^"]+)"[^>]*>[\s\S]*?<\/h\1>/gu)) {
    const headingEnd = heading.index + heading[0].length;
    const precedingMark = marks.findLast((item) => item.index < headingEnd);
    if (precedingMark) {
      foliosByAnchor.set(heading[2], precedingMark[1]);
      continue;
    }
    if (foliosByAnchor.has(heading[2])) continue;
    const openingMark = marks.find((item) => item.index >= headingEnd);
    if (openingMark && /^(?:\s*<(?:div|p)\b[^>]*>)+\s*$/u.test(html.slice(headingEnd, openingMark.index))) {
      foliosByAnchor.set(heading[2], openingMark[1]);
    }
  }
  return html.replace(
    /(<a\b(?=[^>]*\bclass="[^"]*\bcontents-link\b)(?=[^>]*\bhref="#([^"]+)")[^>]*>)([\s\S]*?)(<\/a>)/gu,
    (link, opening, id, label, closing) => {
      const folio = foliosByAnchor.get(id);
      if (!folio) return link;
      const folioLabel = decodeHtml(folio.trim()).replace(/\s+(об\.)$/iu, "$1");
      return `${opening}<span class="contents-label-flow"><span class="contents-label">${label}</span><span class="contents-leader" aria-hidden="true"></span></span><span class="contents-folio">л. ${escapeHtml(folioLabel)}</span>${closing}`;
    }
  );
};
const addBookLayout = (html) => html.includes('id="book-layout-style"')
  ? html.replace(/<style id="book-layout-style">[\s\S]*?<\/style>/u, bookLayoutStyle)
  : html.replace("</head>", `${bookLayoutStyle}</head>`);
const addChurchHighlighting = (html) => {
  let result = html;
  if (result.includes('id="church-name-highlight-style"')) {
    result = result.replace(/<style id="church-name-highlight-style">[\s\S]*?<\/style>/u, churchHighlightStyle);
  } else {
    result = result.replace("</head>", `${churchHighlightStyle}</head>`);
  }
  if (result.includes('id="church-name-highlight-script"')) {
    result = result.replace(/<script id="church-name-highlight-script">[\s\S]*?<\/script>/u, churchHighlightScript);
  } else {
    result = result.replace("</body>", `${churchHighlightScript}</body>`);
  }
  return result;
};
const applyBookTitles = (html, book) => {
  const heading = new RegExp(`<h1\\b([^>]*)>\\s*${escapeRegex(book.full_title)}\\s*<\\/h1>`, "u");
  const fallbackHeading = /<h1\b([^>]*)\bclass="([^"]*\btext-2xl\b[^"]*)"([^>]*)>[\s\S]*?<\/h1>/u;
  let headingMatch = heading.exec(html);
  let headingAttributes;
  if (headingMatch) headingAttributes = headingMatch[1];
  else {
    headingMatch = fallbackHeading.exec(html);
    if (headingMatch) headingAttributes = `${headingMatch[1]}class="${headingMatch[2]}"${headingMatch[3]}`;
  }
  if (!headingMatch) throw new Error(`Main heading for book ${book.id} was not found.`);

  const publicationDatePattern = /<p\b[^>]*>\s*(?:Опубликовано|Добавлено):[\s\S]*?<\/p>/iu;
  let publicationDate = publicationDatePattern.exec(html)?.[0] ?? "";
  if (publicationDate && book.page_updated_date) {
    const updatedDate = new Intl.DateTimeFormat("ru-RU", { dateStyle: "long", timeZone: "UTC" })
      .format(new Date(`${book.page_updated_date}T00:00:00Z`));
    publicationDate = publicationDate.replace(/<\/p>$/u,
      `<br>Обновлено: <time datetime="${escapeHtml(book.page_updated_date)}">${escapeHtml(updatedDate)}</time></p>`);
  }
  const publicationUrl = /<p\b[^>]*>\s*Публикация:\s*<a\b[^>]*href="([^"]+)"/iu.exec(html)?.[1];
  let beforeHeading = html.slice(0, headingMatch.index).replace(publicationDatePattern, "");
  let afterHeading = html.slice(headingMatch.index + headingMatch[0].length);
  afterHeading = afterHeading
    .replace(/^\s*<p\b[^>]*class="[^"]*\bbook-full-title\b[^"]*"[^>]*>[\s\S]*?<\/p>/u, "")
    .replace(/^\s*<div\b[^>]*class="[^"]*\bspace-y-3\b[^"]*"[^>]*>[\s\S]*?<\/div>/u, "");

  const archiveReference = book.archive_reference ? escapeHtml(book.archive_reference) : "";
  const publicationText = book.publication_reference ? escapeHtml(book.publication_reference) : "";
  const publicationReference = publicationUrl && book.publication_reference
    ? `<a href="${escapeHtml(publicationUrl)}" rel="noopener noreferrer" target="_blank">${publicationText}</a>`
    : publicationText;
  const metadata = `${publicationDate ? `${publicationDate}\n` : ""}<h1${headingAttributes}>${escapeHtml(book.short_title)}</h1>
${book.full_title && book.full_title !== book.short_title ? `<p class="book-full-title">${escapeHtml(book.full_title)}</p>` : ""}
${archiveReference || publicationReference ? `<div class="book-bibliography">
  ${archiveReference ? `<p class="book-reference"><span class="book-reference-label">Архивный шифр:</span> ${archiveReference}</p>` : ""}
  ${publicationReference ? `<p class="book-reference"><span class="book-reference-label">Публикации:</span><br>${publicationReference}</p>` : ""}
</div>` : ""}`;
  let result = `${beforeHeading}${metadata}${afterHeading}`;
  return result.replace(/<title>[\s\S]*?<\/title>/u, `<title>${escapeHtml(book.short_title)} — Белозерье</title>`);
};
const embeddedBookStyle = `<style id="embedded-book-style">
body.embedded-book > header,
body.embedded-book > footer { display: none !important; }
html:has(body.embedded-book),
body.embedded-book { min-height: 0 !important; background: transparent !important; scroll-behavior: auto !important; }
/* Scale all rem-based fragment typography uniformly relative to the book page. */
html:has(body.embedded-book) { font-size: 96% !important; }
body.embedded-book main { min-height: 0 !important; }
body.embedded-book .parchment-shell {
  max-width: none !important;
  padding: 0 !important;
}
body.embedded-book .bound-parchment:before,
body.embedded-book .bound-parchment:after,
body.embedded-book .paper-bottom-edge { display: none !important; }
body.embedded-book .bound-parchment {
  padding: 0 calc(2.1rem) 0 1.35rem !important;
  background: transparent !important;
}
body.embedded-book .document-body {
  max-width: none !important;
  margin: 0 !important;
}
html:has(body.embedded-book) {
  scroll-padding-top: 0 !important;
  overscroll-behavior-y: contain;
}
body.embedded-book [id] { scroll-margin-top: 0 !important; }
body.embedded-book .document-body a.place-mention:target:focus { outline: none; }
body.embedded-book .document-body a.place-mention:target:focus-visible {
  text-decoration-thickness: 2px !important;
}
</style>`;
const bookTypographyHref = `../../css/book-typography.css?v=${bookTypographyRevision}`;
const addGlobalBookTypography = (html) => html.includes(`href="${bookTypographyHref}"`)
  ? html
  : html.replace(/<link rel="stylesheet" href="\.\.\/\.\.\/css\/book-typography\.css(?:\?[^"]*)?">/u, "")
    .replace("</head>", `<link rel="stylesheet" href="${bookTypographyHref}"></head>`);
const supplementaryWindowPart = `
const supplementaryWindowPart = (document, anchor, includeHeading = false) => {
  const fragment = [...(document?.querySelectorAll("[data-card-fragment]") ?? [])]
    .find((element) => element.dataset.cardFragment === anchor);
  if (includeHeading && fragment?.dataset.cardFragmentHeading) {
    return document.getElementById(fragment.dataset.cardFragmentHeading) ?? fragment;
  }
  return fragment?.closest(".inline-source-flow") ?? fragment;
};`;
const addEmbeddedBookMode = (html, { supplementary = false } = {}) => {
  let result = html.includes('id="embedded-book-style"')
    ? html.replace(/<style id="embedded-book-style">[\s\S]*?<\/style>/u, embeddedBookStyle)
    : html.replace("</head>", `${embeddedBookStyle}</head>`);
const restrictEmbeddedRecord = `
const restrictToTargetRecord = () => {
  const record = target();
  const documentBody = record?.closest(".document-body");
  if (record?.matches("p") && record.id === endId && documentBody) {
    documentBody.replaceChildren(record);
    return;
  }
  if (!record?.hasAttribute("data-embed-record-only") || !documentBody) return;

  const firstNestedRecord = record.querySelector("section.place-record, section.record");
  if (firstNestedRecord) {
    const tail = document.createRange();
    tail.setStartBefore(firstNestedRecord);
    tail.setEnd(record, record.childNodes.length);
    tail.deleteContents();
  }
  documentBody.replaceChildren(record);
};`;
const script = `<script id="embedded-book-script">if (new URLSearchParams(location.search).get("embed") === "1") { document.body.classList.add("embedded-book"); const parameters = new URLSearchParams(location.search); const targetId = parameters.get("fragment") ?? decodeURIComponent(location.hash.slice(1)); const endId = parameters.get("end") || targetId; const openPlaceId = parameters.get("place"); ${supplementary ? supplementaryWindowPart : ""} const fragmentPart = ${supplementary ? "supplementaryWindowPart" : "(document, id) => document.getElementById(id)"}; const target = () => fragmentPart(document, targetId, true); ${supplementary ? "" : restrictEmbeddedRecord} const ownHeading = (element) => element?.matches("h1,h2,h3,h4,h5,h6") ? element : element?.querySelector(":scope > h1, :scope > h2, :scope > h3, :scope > h4, :scope > h5, :scope > h6") ?? element; const fragmentHeight = () => { const targetElement = target(); const endElement = fragmentPart(document, endId); ${supplementary ? "if (targetElement && endElement) return endElement.getBoundingClientRect().bottom - targetElement.getBoundingClientRect().top + 2;" : ""} const anchor = ownHeading(targetElement); const endAnchor = ownHeading(endElement); const record = endElement?.closest("section.place-record, section.record"); if (!targetElement || !anchor || !endAnchor || !record || anchor.getBoundingClientRect().height <= 0) return 0; const headings = [...record.querySelectorAll("h1,h2,h3,h4,h5,h6")]; const nextHeading = headings.slice(headings.indexOf(endAnchor) + 1).find((heading) => heading.classList.contains("place-heading")); const boundary = nextHeading?.getBoundingClientRect().top; let bottom = anchor.getBoundingClientRect().bottom; for (const element of record.querySelectorAll("*")) { const rect = element.getBoundingClientRect(); if (boundary !== undefined && rect.top >= boundary) continue; bottom = Math.max(bottom, rect.bottom); } return bottom - targetElement.getBoundingClientRect().top + 2; }; const scrollToAnchor = () => { const element = target(); if (element) scrollTo(0, scrollY + element.getBoundingClientRect().top); }; const replaceFragmentLinks = () => document.querySelectorAll('a[href*="/places/"], a[href*="/churches/"]').forEach((link) => { const churchLink = link.matches('a[href*="/churches/"]'); const linkedPlaceId = !churchLink ? link.getAttribute("href")?.split("/places/")[1]?.split("/")[0] : null; const isOpenPlace = Boolean(openPlaceId && linkedPlaceId === openPlaceId); if (churchLink) link.classList.add("church-fragment-link"); if (isOpenPlace) { const anchorId = link.matches("a.place-mention.place-name[id]") ? link.id : link.closest("section.place-record, section.record")?.id ?? link.closest("[data-card-fragment]")?.id; if (anchorId) { link.href = location.pathname + "#" + encodeURIComponent(anchorId); link.dataset.openPlaceSourceLink = "true"; } } link.target = "_top"; }); const reportFragmentHeight = () => { const height = fragmentHeight(); if (height > 0) parent.postMessage({ type: "belozerye-source-fragment", anchor: targetId, endAnchor: endId, height: Math.ceil(height) }, location.origin); }; document.addEventListener("click", (event) => { const link = event.target.closest('a[href*="/places/"], a[href*="/churches/"], a[data-open-place-source-link]'); if (!link) return; event.preventDefault(); const rawHref = link.getAttribute("href") || ""; const linkedPlaceId = rawHref.split("/places/")[1]?.split("/")[0]; let destination = link.href; if (openPlaceId && linkedPlaceId === openPlaceId) { const anchorId = link.matches("a.place-mention.place-name[id]") ? link.id : link.closest("section.place-record, section.record")?.id ?? link.closest("[data-card-fragment]")?.id; if (anchorId) destination = location.pathname + "#" + encodeURIComponent(anchorId); } window.top.location.assign(destination); }); addEventListener("load", () => { ${supplementary ? "" : "restrictToTargetRecord();"} replaceFragmentLinks(); setTimeout(() => { scrollToAnchor(); reportFragmentHeight(); }, 150); setTimeout(() => { scrollToAnchor(); reportFragmentHeight(); }, 500); }); }</script>`;
  if (!result.includes('id="embedded-book-script"')) {
    result = result.replace(/<body\b[^>]*>/iu, (opening) => `${opening}${script}`);
  } else {
    result = result.replace(/<script id="embedded-book-script">[\s\S]*?<\/script>/u, script);
  }
  return result;
};
for (const mention of mentions) {
  const fragmentMentions = mentionsByFragment.get(mention.fragment_id) ?? [];
  fragmentMentions.push(mention);
  mentionsByFragment.set(mention.fragment_id, fragmentMentions);
}

const extractFragmentFromBook = (html, fragment, book) => {
  const sectionIdMatch = new RegExp(`\\bid="(?:${escapeRegex(fragment.id)}|${escapeRegex(fragment.source_heading_id)})"`, "iu").exec(html);
  const headingPattern = fragment.plain_source_lead
    ? new RegExp(`<span\\b[^>]*\\bid="${escapeRegex(fragment.source_heading_id)}"[^>]*>[^<]*<\\/span>`, "iu")
    : new RegExp(`<h([1-6])\\b[^>]*\\bid="${escapeRegex(fragment.source_heading_id)}"[^>]*>[\\s\\S]*?<\\/h\\1>`, "iu");
  const initialHeadingMatch = headingPattern.exec(html);
  const markerIndex = sectionIdMatch?.index ?? initialHeadingMatch?.index ?? -1;
  const sectionStart = markerIndex === -1 ? -1 : html.lastIndexOf("<section", markerIndex);
  const sectionOpenEnd = sectionStart === -1 ? -1 : html.indexOf(">", sectionStart);
  const sectionCloseStart = sectionOpenEnd === -1 ? -1 : html.indexOf("</section>", sectionOpenEnd);
  if (sectionStart === -1 || sectionOpenEnd === -1 || sectionCloseStart === -1) {
    throw new Error(`Не найден раздел фрагмента ${fragment.id} в книге ${book.id}.`);
  }

  const sectionOpening = html.slice(sectionStart, sectionOpenEnd + 1);
  if (!/class="[^"]*\b(?:place-record|record)\b[^"]*"/iu.test(sectionOpening)) {
    throw new Error(`Фрагмент ${fragment.id} находится вне раздела записи.`);
  }

  const sectionBody = html.slice(sectionOpenEnd + 1, sectionCloseStart);
  const headingMatch = headingPattern.exec(sectionBody)
    ?? /<h([1-6])\b[^>]*class="[^"]*\b(?:place-heading|record-title)\b[^"]*"[^>]*>[\s\S]*?<\/h\1>/iu.exec(sectionBody);
  if (!headingMatch) {
    throw new Error(`Не найден исходный заголовок ${fragment.source_heading_id} для фрагмента ${fragment.id}.`);
  }

  const headingOpenEnd = headingMatch[0].indexOf(">");
  const headingCloseStart = headingMatch[0].lastIndexOf("</");
  const headingHtml = headingMatch[0].slice(headingOpenEnd + 1, headingCloseStart);
  const inlineDescription = /<span\b[^>]*\bclass="[^"]*\bchurch-description\b[^"]*"[^>]*>[\s\S]*?<\/span>/iu.exec(headingHtml);
  const headingText = plainText(inlineDescription ? headingHtml.replace(inlineDescription[0], "") : headingHtml);
  let punctuation = /[,.]$/u.exec(headingText)?.[0] ?? ",";
  const sourceName = fragment.source_name_override
    ?? headingText.replace(/[,.]$/u, "").trim();
  const afterHeadingIndex = headingMatch.index + headingMatch[0].length;
  const headingLineStart = sectionBody.lastIndexOf("<div", headingMatch.index);
  const headingLineOpenEnd = headingLineStart === -1 ? -1 : sectionBody.indexOf(">", headingLineStart);
  const headingLineOpening = headingLineOpenEnd === -1 ? "" : sectionBody.slice(headingLineStart, headingLineOpenEnd + 1);
  const headingLineClose = /class="[^"]*\brecord-heading-line\b[^"]*"/iu.test(headingLineOpening)
    ? sectionBody.indexOf("</div>", afterHeadingIndex)
    : -1;
  let fragmentSource = headingLineClose === -1
    ? sectionBody.slice(afterHeadingIndex)
    : sectionBody.slice(afterHeadingIndex, headingLineClose) + sectionBody.slice(headingLineClose + 6);
  if (fragment.plain_source_lead) fragmentSource = `<p>${fragmentSource}`;
  if (inlineDescription) fragmentSource = inlineDescription[0];
  if (fragment.following_only) fragmentSource = "";
  if (fragment.include_following_class) {
    const followingHtml = html.slice(sectionCloseStart + "</section>".length);
    const followingPattern = new RegExp(
      `^\\s*(<([a-z][a-z0-9]*)\\b[^>]*class="[^"]*\\b${escapeRegex(fragment.include_following_class)}\\b[^"]*"[^>]*>[\\s\\S]*?<\\/\\2>)`,
      "iu"
    );
    let remainder = followingHtml;
    while (true) {
      const followingMatch = followingPattern.exec(remainder);
      if (!followingMatch) break;
      fragmentSource += `\n${followingMatch[1]}`;
      remainder = remainder.slice(followingMatch[0].length);
    }
  }
  if (fragment.exclude_nested_sections) {
    fragmentSource = fragmentSource
      .replace(/^\s*<div\b[^>]*class="[^"]*\bvillage-lines\b[^"]*"[^>]*>/iu, "")
      .replace(/<section\b[\s\S]*$/iu, "")
      .trim();
  }
  if (fragment.content_class) {
    const contentPattern = new RegExp(
      `<([a-z][a-z0-9]*)\\b[^>]*class="[^"]*\\b${escapeRegex(fragment.content_class)}\\b[^"]*"[^>]*>[\\s\\S]*?<\\/\\1>`,
      "iu"
    );
    const contentMatch = contentPattern.exec(sectionBody);
    if (!contentMatch) {
      throw new Error(`Не найден блок .${fragment.content_class} для фрагмента ${fragment.id}.`);
    }
    fragmentSource = contentMatch[0];
  }
  if (/^[,.]/u.test(plainText(fragmentSource))) punctuation = "";
  if (fragment.source_punctuation_override !== undefined) {
    punctuation = fragment.source_punctuation_override;
  }
  const fragmentHtml = cleanFragmentHtml(fragmentSource);
  const headingAbsoluteEnd = sectionOpenEnd + 1 + headingMatch.index + headingMatch[0].length;
  const folioMarks = [...html.slice(0, headingAbsoluteEnd).matchAll(
    /<span\b[^>]*class="[^"]*\bpage-mark\b[^"]*"[^>]*>\(л\.\s*([^)]+)\)<\/span>/giu
  )];
  const folio = decodeHtml(folioMarks.at(-1)?.[1]?.trim() ?? fragment.folio)
    .replace(/\s+(об\.)$/iu, "$1");

  if (!sourceName || (!fragmentHtml && !fragment.allow_empty)) {
    throw new Error(`Не удалось извлечь текст фрагмента ${fragment.id} из книги ${book.id}.`);
  }
  return { sourceName, punctuation, fragmentHtml, folio };
};
const addContentFragmentAnchor = (html, fragment) => {
  if (!fragment.content_class || html.includes(`id="${fragment.id}"`)) return html;
  const pattern = new RegExp(
    `(<section\\b[^>]*\\bid="${escapeRegex(fragment.source_heading_id)}"[^>]*>[\\s\\S]*?<([a-z][a-z0-9]*)\\b)([^>]*\\bclass="[^"]*\\b${escapeRegex(fragment.content_class)}\\b[^"]*"[^>]*)>`,
    "iu"
  );
  return html.replace(pattern, `$1 id="${fragment.id}"$3>`);
};

const addBookReadingPosition = (html) => {
  const script = `<script id="book-reading-position-script">${bookReadingPositionScript}</script>`;
  let updated = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/giu, (existing) =>
    existing.includes("const scrollToHashTarget =") && existing.includes("const scheduleHashScroll =") ? "" : existing
  );
  return updated.includes('id="book-reading-position-script"')
    ? updated.replace(/<script id="book-reading-position-script">[\s\S]*?<\/script>/u, script)
    : updated.replace("</body>", `${script}</body>`);
};

const addBookRefresh = (html, book) => {
  const metadata = `<meta name="belozerye-book-revision" content="${bookRevisions.get(book.id)}" data-book-slug="${escapeHtml(book.id)}">`;
  const script = `<script id="book-refresh-script">${bookRefreshScript}</script>`;
  return html.replace("</head>", `${metadata}</head>`).replace("</body>", `${script}</body>`);
};

for (const book of books) {
  const bookPath = path.join(root, "dist", "books", book.id, "index.html");
  let html = bookDocuments.get(book.id);
  if (!html) throw new Error(`В базе нет текста книги ${book.id}. Пересоздайте базу данных.`);
  html = html.replaceAll("../../belozerye-monastery-logo.svg", "../../images/icons/belozerye-monastery-logo.svg");
  html = html.replaceAll("parchment-seamless-v13.webp", "parchment-seamless-v14.webp");
  html = html.replace("</head>", '<link rel="preload" as="image" href="../../images/textures/parchment-seamless-v14.webp" fetchpriority="high"></head>');
  if (book.id === "0005") {
    html = html.replace(
      '<h1 id="0005-0001-heading" class="primary-section-heading"',
      '<section id="0005-0001" class="church-record place-record" data-astro-cid-zcak6nys><h1 id="0005-0001-heading" class="primary-section-heading place-heading"'
    );
    html = html.replace(
      '</p><section id="0005-0002"',
      '</p></section><section id="0005-0002"'
    );
    html = html.replace(
      '</h1><section id="0005-0002"',
      '</h1></section><section id="0005-0002"'
    );
    html = html.replaceAll(
      "Да Устюговские волости",
      "Да Устюговские [Усть-Угольской] волости"
    );
    html = html.replaceAll("Новцо Давыдово", "новцо Давыдово");
    html = html.replace(
      /(<h3\b[^>]*\bid="0005-0043-heading"[^>]*>\s*<span)(?![^>]*\bplain-heading-text\b)([^>]*>Да церковные земли в<\/span>)/u,
      '$1 class="plain-heading-text"$2'
    );
  }
  if (book.id === "0001") {
    html = html.replace(/<div class="contents-entry contents-level-3"[^>]*><a class="contents-link"[^>]*href="#0001-0100-heading">[^<]*<\/a><\/div>/u, "");
    html = html.replaceAll(
      /Починок Дроздове(?! \[Дроздово\])/gu,
      "Починок Дроздове [Дроздово]"
    );
    html = html.replace(
      /(<h3\b[^>]*\bid="0001-0100-heading"[^>]*>)(?!<span class="heading-inline-prose">)На монастырской же земле\s+/u,
      '$1<span class="heading-inline-prose">На монастырской же земле </span>'
    );
  }
  if (book.id === "0003") {
    html = html.replace(
      /(А на погосте )церковь Богоявление\s*(<span class="page-mark"[^>]*>\(л\. 1544об\.\)<\/span>)(\s*Господа нашего Иисуса Христа)/u,
      '$1<span class="church-name-highlight">церковь Богоявление</span> $2<span class="church-name-highlight">$3</span>'
    );
    html = html.replace(
      /(А на погосте )(<a href="[^"]*\/churches\/004\/">церковь Богоявление\s*<span class="page-mark"[^>]*>\(л\. 1544об\.\)<\/span>\s*Господа нашего Иисуса Христа<\/a>)/u,
      '$1<span class="church-name-highlight">$2</span>'
    );
    html = html.replace(
      /(а другая )церковь страстотерпца Христова Георгия(?= древяная)/u,
      '$1<span class="church-name-highlight">церковь страстотерпца Христова Георгия</span>'
    );
  }
  if (book.id === "0002") html = syncContentsWithHeadings(html);
  html = formatContentsLabels(html, { capitalize: book.id === "0005" });
  const bookFragments = fragments.filter((item) => item.book_id === book.id);
  html = addContentsFolios(html, bookFragments);
  html = addContentsLevelToggles(html);
  html = addBookRefresh(addBookReadingPosition(addEmbeddedBookMode(addChurchHighlighting(addBookLayout(applyBookTitles(html, book))))), book);
  for (const fragment of bookFragments) {
    if (fragment.inline_place_mention) {
      const anchor = new RegExp(`<a\\b[^>]*\\bid="${escapeRegex(fragment.source_heading_id)}"[^>]*>`, "u").exec(html);
      if (!anchor) throw new Error(`Не найдено упоминание поселения ${fragment.source_heading_id}.`);
      const start = html.lastIndexOf("<p", anchor.index);
      const end = html.indexOf("</p>", anchor.index);
      if (start < 0 || end < 0) throw new Error(`Не найден абзац с упоминанием ${fragment.id}.`);
      const paragraph = html.slice(start, end + "</p>".length);
      if (fragment.source_context_heading_id) {
        const headingPattern = new RegExp(
          `<h[1-6]\\b[^>]*\\bid="${escapeRegex(fragment.source_context_heading_id)}"[^>]*>[\\s\\S]*?<\\/h[1-6]>`,
          "u"
        );
        const heading = headingPattern.exec(html);
        if (!heading || heading.index > anchor.index) {
          throw new Error(`Не найден контекстный заголовок для упоминания ${fragment.id}.`);
        }
        const nextHeading = /<h[1-6]\b[^>]*>/u.exec(html.slice(heading.index + heading[0].length, anchor.index));
        if (nextHeading) throw new Error(`Контекстный заголовок не относится к упоминанию ${fragment.id}.`);
        fragment.html = cleanFragmentHtml(heading[0] + paragraph);
      } else {
        fragment.html = cleanFragmentHtml(paragraph);
      }
      continue;
    }
    if (fragment.church_source_only) {
      html = addContentFragmentAnchor(html, fragment);
      continue;
    }
    const extracted = extractFragmentFromBook(html, fragment, book);
    fragment.html = extracted.fragmentHtml;
    fragment.folio = extracted.folio;
    for (const mention of mentionsByFragment.get(fragment.id) ?? []) {
      mention.source_name = extracted.sourceName;
      mention.source_punctuation = extracted.punctuation;
    }
    html = addContentFragmentAnchor(html, fragment);
  }
  if (book.id === "0001" && !html.includes('id="0001-0100"')) {
    html = html.replace(
      /<h3\b[^>]*\bid="0001-0100-heading"[^>]*>([\s\S]*?)<\/h3>/u,
      '<p class="church-source-lead" id="0001-0100-heading">$1</p>'
    );
    const nativityChurchPattern = /(<p\b[^>]*\bid="0001-0100-heading"[^>]*>[\s\S]*?<\/p>\s*<p\b[^>]*\bclass="[^"]*\bclosing-church\b[^"]*"[^>]*>[\s\S]*?<\/p>)/u;
    if (!nativityChurchPattern.test(html)) {
      throw new Error("Не найден фрагмент церкви Рождества Богородицы в книге 1544 года.");
    }
    html = html.replace(
      nativityChurchPattern,
      '<section class="record church-source-fragment" id="0001-0100">$1</section>'
    );
  }
  bookHtmlByPath.set(bookPath, html);
}

for (const mention of mentions) {
  if (!placesById.has(mention.place_id)) throw new Error(`Упоминание ${mention.id} ссылается на неизвестное поселение.`);
  if (!["exact", "probable", "unreviewed"].includes(mention.match_reliability)) throw new Error(`Упоминание ${mention.id} имеет недопустимую надёжность соответствия.`);
  if (!fragmentsById.has(mention.fragment_id)) throw new Error(`Упоминание ${mention.id} ссылается на неизвестный фрагмент.`);
  if (!mention.source_name) throw new Error(`В упоминании ${mention.id} не заполнено название из источника.`);
  const fragment = fragmentsById.get(mention.fragment_id);
  if (!mention.source_context?.uezd && !fragment.administrative_context_partial) {
    throw new Error(`В упоминании ${mention.id} не заполнено поле source_context.uezd.`);
  }
  if (!mention.source_context?.volost && !mention.source_context?.selo && !mention.source_context?.subdivision
    && !fragment.administrative_context_partial) {
    throw new Error(`В упоминании ${mention.id} не задана волость или другое административное подразделение.`);
  }
  const landCategories = mention.source_context?.land_categories ?? [mention.source_context?.land_category];
  if (landCategories.length === 0 || landCategories.some((category) => !category?.label)) {
    throw new Error(`В упоминании ${mention.id} не заполнена категория земли.`);
  }
}

const sourceYearValue = (year) => {
  const label = String(year).trim();
  const match = label.match(/\d{4}/u);
  if (!match) return Number.NEGATIVE_INFINITY;
  const value = Number(match[0]);
  return /^до\s+/iu.test(label) ? value - .5 : value;
};
const latestMentionForPlace = (place) => mentions
  .filter((mention) => mention.place_id === place.id)
  .reduce((latest, mention) => {
    if (!latest) return mention;
    const mentionBook = booksById.get(fragmentsById.get(mention.fragment_id).book_id);
    const latestBook = booksById.get(fragmentsById.get(latest.fragment_id).book_id);
    return sourceYearValue(mentionBook.year) > sourceYearValue(latestBook.year) ? mention : latest;
  }, null);
const placeTypePattern = "(?:деревня|деревни|полдеревни|полдеревня|пустошь|пустоши|пустош|селище|селища|починок|новцо|займище)";
const bareRiverLocationPattern = "(?:Шехсне|Уломе)";
const normalizedPlaceName = (sourceName) => {
  let name = String(sourceName).trim();
  name = name.replace(/^\[([^\]]+)\]/u, "$1");
  name = name.replace(
    new RegExp(`^(${placeTypePattern})\\s*,?\\s+что\\s+(?:была|было|был|были)\\s+${placeTypePattern}\\s+`, "iu"),
    "$1 "
  );
  name = name.replace(
    new RegExp(`,\\s*что\\s+(?:была|было|был|были)\\s+${placeTypePattern}\\s+[\\s\\S]*$`, "iu"),
    ""
  );
  name = name.replace(
    new RegExp(`^${placeTypePattern}(?=\\s)`, "iu"),
    (type) => type.toLocaleLowerCase("ru-RU")
  );
  name = name.replace(/\s+на\s+(?:реке|речке|ручье|ручью)(?=\s|$|[,.])[\s\S]*$/iu, "");
  name = name.replace(new RegExp(`\\s+на\\s+${bareRiverLocationPattern}(?=$|[,.])[\\s\\S]*$`, "iu"), "");
  name = name.replace(/\s+против(?=\s|$|[,.])[\s\S]*$/iu, "");
  name = name.replace(/\s+(?:на\s+)?пуст(?:а|ая|ое|ой|ои)(?=\s|$|[,.])[\s\S]*$/iu, "");
  return name.replace(/[,.\s]+$/u, "").trim();
};
const formerPlaceName = (sourceName) => {
  const name = String(sourceName).trim();
  const prefixMatch = new RegExp(
    `^${placeTypePattern}\\s*,?\\s+что\\s+(?:была|было|был|были)\\s+(${placeTypePattern})\\s+([\\s\\S]+)$`,
    "iu"
  ).exec(name);
  const suffixMatch = prefixMatch ? null : new RegExp(
    `^[\\s\\S]+?,\\s*что\\s+(?:была|было|был|были)\\s+(${placeTypePattern})\\s+([\\s\\S]+)$`,
    "iu"
  ).exec(name);
  const match = prefixMatch ?? suffixMatch;
  return match ? normalizedPlaceName(`${match[1]} ${match[2]}`) : "";
};
const placeNameWithoutType = (sourceName) => normalizedPlaceName(sourceName)
  .replace(new RegExp(`^${placeTypePattern}\\s+`, "iu"), "")
  .trim();
const separateHistoricalNames = (name) => {
  const value = String(name).trim();
  const match = /^(.*?),\s*(?:а\s+)?(?:зовут|называют)\s+(.+)$/iu.exec(value);
  if (!match) return [value];
  const first = match[1].trim();
  const second = match[2].trim();
  const type = new RegExp(`^(${placeTypePattern})\\s+`, "iu").exec(first)?.[1];
  return [first, type ? `${type} ${second}` : second];
};
const separateHistoricalState = (name, period) => {
  const value = String(name).trim();
  const formerMatch = new RegExp(
    `^(${placeTypePattern})\\s*,?\\s*что\\s+(?:было|была|был|были)\\s+(${placeTypePattern})\\s+(.+)$`,
    "iu"
  ).exec(value);
  if (formerMatch) {
    return [
      { label: `${formerMatch[2]} ${formerMatch[3]}`, period: `до ${period}` },
      { label: `${formerMatch[1]} ${formerMatch[3]}`, period }
    ];
  }
  return separateHistoricalNames(value).map((label) => ({ label, period }));
};
const primaryPlaceName = (sourceName) => placeNameWithoutType(sourceName)
  .replace(/,\s*[^,]+?\s+тож(?=$|[,.])/iu, "")
  .replace(/[,.\s]+$/u, "")
  .trim();
const mainPlaceName = (place) => {
  if (place.name) return place.name;
  if (Array.isArray(place.name_variants) && place.name_variants.length > 0) {
    return placeNameWithoutType(place.name_variants[0]);
  }
  const latestMention = latestMentionForPlace(place);
  return primaryPlaceName(latestMention?.historical_name_override ?? latestMention?.source_name);
};
const historicalPlaceName = (state) => {
  const type = state.type_label?.toLocaleLowerCase("ru-RU");
  if (state.type_code === "pogost" && type && /(?:ск(?:ий|ой)|ций)$/iu.test(state.name)) {
    return { name: `${state.name} ${type}`, prefix: "" };
  }
  return { name: state.name, prefix: type ? `${type} ` : "" };
};
const displayName = (place) => mainPlaceName(place);
const formatSubdivision = (subdivision) => ({
  "Чюравских": "Чуровские",
  "Судбицах": "Судбицы",
  "Чароме": "Чарома",
  "Тове": "Това"
}[subdivision] ?? subdivision);
const formatSubdivisionHierarchy = (context) => {
  const paths = context.subdivision_paths ?? [context.subdivision ?? []].flat().map((name) => [name]);
  return paths.filter((path) => !paths.some((other) =>
    other.length > path.length && path.every((name, index) => other[index] === name)))
    .map((path) => path.map((name) => context.subdivision_labels?.[name] ?? formatSubdivision(name)).join(" · ")).join(" / ");
};
const formatSourceContext = (context) => [
  context.uezd ? `${context.uezd} уезд` : null,
  context.stan ? `${context.stan} стан` : null,
  context.prikaz ? `${context.prikaz} приказ` : null,
  [
    context.volost_label ?? (context.volost ? `${context.volost} волость` : null),
    context.selo_label ?? (context.selo ? `Село ${context.selo}` : null)
  ].filter(Boolean).join(" / "),
  formatSubdivisionHierarchy(context) || null
].filter(Boolean).join(" · ");
const formatFolioMark = (folio) => `(л. ${folio.replace(/\s+(об\.)$/iu, "$1")})`;
const formatCoordinate = (value, positive, negative) => {
  const absolute = Math.abs(value);
  const degrees = Math.floor(absolute);
  const minutesFloat = (absolute - degrees) * 60;
  const minutes = Math.floor(minutesFloat);
  const seconds = Math.round((minutesFloat - minutes) * 60);
  const direction = (value >= 0 ? positive : negative).replaceAll(" ", "\u00a0");
  return `${degrees}°${minutes}′${seconds}″\u00a0${direction}`;
};
const renderMap = (placeLocation, fallbackLocation = null) => {
  const coordinates = placeLocation?.geometry?.type === "Point" ? placeLocation.geometry.coordinates : null;
  if (Array.isArray(coordinates) && coordinates.length >= 2 && coordinates.every(Number.isFinite)) {
    const [longitude, latitude] = coordinates;
    const locationNote = placeLocation.properties?.location_note;
    return {
      longitude,
      latitude,
      zoom: 14,
      locationNote: locationNote?.startsWith("База «Белозерский уезд», NasPunkt, OBJECTID ") ? null : locationNote,
      coordinatesText: `${formatCoordinate(latitude, "с. ш.", "ю. ш.")}, ${formatCoordinate(longitude, "в. д.", "з. д.")}`,
      linkUrl: `https://yandex.ru/maps/?ll=${longitude}%2C${latitude}&z=14&pt=${longitude}%2C${latitude}`,
      known: true
    };
  }
  const fallbackCoordinates = fallbackLocation?.geometry?.type === "Point"
    ? fallbackLocation.geometry.coordinates
    : null;
  const hasFallbackCoordinates = Array.isArray(fallbackCoordinates)
    && fallbackCoordinates.length >= 2
    && fallbackCoordinates.every(Number.isFinite);
  return {
    longitude: hasFallbackCoordinates ? fallbackCoordinates[0] : 38.1,
    latitude: hasFallbackCoordinates ? fallbackCoordinates[1] : 59.6,
    zoom: hasFallbackCoordinates ? 12 : 8,
    coordinatesText: "не установлены",
    known: false
  };
};
const locationIcon = `<svg
        class="location-icon"
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true">
        <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/>
        <circle cx="12" cy="10" r="2.5"/>
      </svg>`;
const placeLocationIcon = `<svg
        class="location-icon location-place-icon"
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.8"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true">
        <path d="M3 10.5 12 3l9 7.5"/>
        <path d="M5 10.5h14V21H5z"/>
        <path d="M5 14.5h14M5 17.75h14M10 21v-5h4v5M8.5 10.5 12 7l3.5 3.5"/>
      </svg>`;
const renderPlaceMeta = (place, map, extraMeta = "", extraMetaFirst = false) => {
  const statusMeta = `    <!-- Status -->

    <div class="place-status">
      <span class="status-dot"></span>
      <div class="status-text">
        <span class="location-label">Статус</span>
        <span class="status-value">${escapeHtml(place.status.label)}</span>
      </div>
    </div>`;
  const coordinatesMeta = `    <!-- Coordinates -->

    <div class="place-location">

      ${locationIcon}

      <div class="location-text">

        <span class="location-label">
          Координаты
        </span>

        <span class="location-coordinate-value">
        ${map.known ? `<a
          class="location-coordinates"
          href="${escapeHtml(map.linkUrl)}"
          target="_blank"
          rel="noopener noreferrer">
          ${escapeHtml(map.coordinatesText)}
        </a>` : `<span class="location-coordinates">${escapeHtml(map.coordinatesText)}</span>`}
        ${map.known && map.locationNote ? `<span class="source-match-info location-uncertainty">
          <button class="source-match-info-button" type="button" aria-label="Положение установлено предположительно" aria-describedby="location-match-reason">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 10.5v6M12 7.5h.01"/></svg>
          </button>
          <span class="source-match-tooltip" id="location-match-reason" role="tooltip">${escapeHtml(map.locationNote)}</span>
        </span>` : ""}
        </span>

      </div>

    </div>`;
  const metaItems = extraMetaFirst && extraMeta
    ? [extraMeta, statusMeta, coordinatesMeta]
    : [statusMeta, coordinatesMeta, extraMeta];
  return `    <div class="place-meta-row${extraMeta ? " has-extra-meta" : ""}">

${metaItems.filter(Boolean).join("\n\n")}

    </div>`;
};
const mapPlaces = locations.features.flatMap((feature) => {
  const markerPlace = placesById.get(feature.properties?.place_id);
  const coordinates = feature.geometry?.type === "Point" ? feature.geometry.coordinates : null;
  if (!markerPlace || !Array.isArray(coordinates) || coordinates.length < 2 || !coordinates.every(Number.isFinite)) {
    return [];
  }
  return [{
    place: markerPlace,
    longitude: coordinates[0],
    latitude: coordinates[1]
  }];
});
const coordinateKey = ({ longitude, latitude }) => `${longitude},${latitude}`;
const placeCoordinateKeys = new Set(mapPlaces.map(coordinateKey));
const mapChurches = churches
  .filter((church) => Number.isFinite(church.longitude) && Number.isFinite(church.latitude))
  .map((church) => ({ church, longitude: church.longitude, latitude: church.latitude }));
const overlappingChurchMarkers = new Map();
for (const marker of mapChurches) {
  const key = coordinateKey(marker);
  if (!placeCoordinateKeys.has(key)) continue;
  const group = overlappingChurchMarkers.get(key) ?? [];
  group.push(marker);
  overlappingChurchMarkers.set(key, group);
}

const radiansPerDegree = Math.PI / 180;
const churchMarkerAngularOffset = 100 / 6371008.8;
for (const group of overlappingChurchMarkers.values()) {
  group.sort((left, right) => left.church.id.localeCompare(right.church.id));
  for (const [index, marker] of group.entries()) {
    const bearing = Math.PI / 2 + 2 * Math.PI * index / group.length;
    const latitude = marker.latitude * radiansPerDegree;
    const shiftedLatitude = Math.asin(
      Math.sin(latitude) * Math.cos(churchMarkerAngularOffset)
      + Math.cos(latitude) * Math.sin(churchMarkerAngularOffset) * Math.cos(bearing)
    );
    const longitudeOffset = Math.atan2(
      Math.sin(bearing) * Math.sin(churchMarkerAngularOffset) * Math.cos(latitude),
      Math.cos(churchMarkerAngularOffset) - Math.sin(latitude) * Math.sin(shiftedLatitude)
    );
    marker.latitude = shiftedLatitude / radiansPerDegree;
    marker.longitude = marker.longitude + longitudeOffset / radiansPerDegree;
    if (marker.longitude > 180) marker.longitude -= 360;
    if (marker.longitude < -180) marker.longitude += 360;
  }
}
const churchCardDisplayName = (church) => church.name;
const renderMapSection = (place, map) => {
  return `  <section
    id="card-map"
    class="place-map"
    aria-label="Карта: ${escapeHtml(displayName(place))}">

    <div class="map-frame">

      <div class="map-collapse-control ol-unselectable ol-control">
        <button type="button" data-map-toggle aria-controls="card-map" aria-expanded="true" aria-label="Свернуть карту" title="Свернуть карту">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 4h16v16H4zM9 4v16m8-12-4 4 4 4"/></svg>
        </button>
      </div>

      <div
        id="village-map"
        aria-label="Интерактивная карта: ${escapeHtml(displayName(place))}">
      </div>

    </div>

  </section>`;
};
const renderMapScripts = (place, map, isChurchPage = false) => `<!-- OpenLayers -->

<script src="https://cdn.jsdelivr.net/npm/ol@10.11.0/dist/ol.js"></script>
<script src="../../js/map-marker-settings.js"></script>
<script src="../../js/yandex-map.js"></script>

<script>
  const villageLat = ${map.latitude};
  const villageLon = ${map.longitude};
  const activePlaceId = ${JSON.stringify(place.id)};
  const placePagePath = ${JSON.stringify(isChurchPage ? "../../places/" : "../")};
  const markerContainer = document.querySelector(".map-frame");
  const markerSettings = window.BelozeryeMapMarkers;
  const cardMarkerEntries = [];
  const cardClusterOverlays = [];

  const map = new ol.Map({
    target: "village-map",
    layers: [window.BelozeryeYandexMaps.createLayer()],
    interactions: ol.interaction.defaults.defaults({ mouseWheelZoom: true }),
    view: new ol.View({
      center: ol.proj.fromLonLat([villageLon, villageLat]),
      zoom: ${map.zoom}
    }),
    controls: ol.control.defaults.defaults({ attribution: false, zoom: true, rotate: false }).extend([
      new ol.control.ScaleLine({ units: "metric" }),
      new ol.control.FullScreen(),
      new ol.control.Control({ element: document.querySelector(".map-collapse-control") })
    ])
  });
  window.BelozeryeYandexMaps.addAttribution(map);
  new ResizeObserver(() => {
    if (document.getElementById("village-map").getBoundingClientRect().width > 0) map.updateSize();
  }).observe(document.getElementById("village-map"));
  const updateCardClusters = () => {
    cardClusterOverlays.splice(0).forEach((overlay) => map.removeOverlay(overlay));
    cardMarkerEntries.forEach((entry) => {
      entry.element.style.display = "";
      entry.labelElement.style.visibility = "";
    });
    const visibleLabelBounds = [];
    const allIconEntries = cardMarkerEntries.map((entry) => ({
      entry,
      bounds: entry.iconElement.getBoundingClientRect()
    }));
    for (const entry of [...cardMarkerEntries].sort((left, right) => Number(right.active) - Number(left.active))) {
      const labelBounds = entry.labelElement.getBoundingClientRect();
      if (entry.active) {
        visibleLabelBounds.push(labelBounds);
        continue;
      }
      const overlapsIcon = allIconEntries.some((item) => item.entry !== entry
        && markerSettings.clusters.overlaps(labelBounds, item.bounds));
      const overlapsLabel = visibleLabelBounds.some((bounds) => markerSettings.clusters.overlaps(labelBounds, bounds));
      if (overlapsIcon || overlapsLabel) entry.labelElement.style.visibility = "hidden";
      else visibleLabelBounds.push(labelBounds);
    }
    for (const kind of ["place", "church"]) {
      const entries = cardMarkerEntries.filter((entry) => entry.marker.kind === kind && !entry.active).map((entry) => {
        const coordinate = ol.proj.fromLonLat([entry.marker.longitude, entry.marker.latitude]);
        const rect = entry.iconElement.getBoundingClientRect();
        return { ...entry, kind, coordinate, bounds: {
          left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom
        } };
      });
      for (const group of markerSettings.clusters.group(entries)) {
        if (group.length < 2) continue;
        const members = group;
        members.forEach((member) => { member.element.style.display = "none"; });
        const clusterElement = document.createElement("button");
        clusterElement.type = "button";
        clusterElement.className = "map-marker-cluster" + (kind === "church" ? " is-church" : "");
        clusterElement.style.zIndex = String(markerSettings.clusters.zIndex);
        clusterElement.style.pointerEvents = "auto";
        clusterElement.textContent = String(members.length);
        clusterElement.setAttribute("aria-label", "Приблизить группу из " + members.length + " объектов");
        clusterElement.addEventListener("click", () => {
          const extent = ol.extent.createEmpty();
          members.forEach((member) => ol.extent.extend(extent, new ol.geom.Point(member.coordinate).getExtent()));
          map.getView().fit(extent, { padding: [55, 55, 55, 55], maxZoom: 14, duration: 250 });
        });
        const center = members.reduce((sum, member) => [sum[0] + member.coordinate[0] / members.length, sum[1] + member.coordinate[1] / members.length], [0, 0]);
        const clusterOverlay = new ol.Overlay({
          element: clusterElement,
          positioning: "center-center",
          position: center,
          stopEvent: true
        });
        cardClusterOverlays.push(clusterOverlay);
        map.addOverlay(clusterOverlay);
      }
    }
    for (const entry of cardMarkerEntries.filter((item) => item.active)) {
      map.removeOverlay(entry.overlay);
      map.addOverlay(entry.overlay);
    }
    const clusterBounds = cardClusterOverlays.map((overlay) => overlay.getElement().getBoundingClientRect());
    for (const entry of cardMarkerEntries.filter((item) => item.element.style.display !== "none")) {
      if (entry.active) continue;
      if (!clusterBounds.some((bounds) => markerSettings.clusters.overlaps(entry.labelElement.getBoundingClientRect(), bounds))) continue;
      entry.labelElement.style.visibility = "hidden";
    }
  };
  map.on("moveend", updateCardClusters);

  const loadMapMarkers = async () => {
    try {
      const response = await fetch("../../data/place-markers.json", { cache: "no-store" });
      if (!response.ok) throw new Error("HTTP " + response.status);
      const markers = await response.json();
      markers.sort((left, right) => Number(left.id === activePlaceId) - Number(right.id === activePlaceId));

      for (const marker of markers) {
        const active = marker.id === activePlaceId;
        const markerElement = document.createElement("a");
        markerElement.className = "village-marker-link" + (active ? " is-active" : "") + (marker.kind === "church" ? " is-church" : "");
        markerElement.style.zIndex = String(active ? markerSettings.active.zIndex : 0);
        markerElement.style.gap = marker.kind === "church"
          ? (active ? markerSettings.church.activeLabelGap : markerSettings.church.labelGap) + "px"
          : markerSettings.place.labelOffsetX - 1 + "px";
        markerElement.href = active ? "./" : marker.kind === "church"
          ? "../../churches/" + encodeURIComponent(marker.slug) + "/"
          : placePagePath + encodeURIComponent(marker.slug) + "/";
        markerElement.setAttribute("aria-label", (active ? "Открыта страница" : "Открыть страницу") + ": " + marker.name);
        if (active) markerElement.setAttribute("aria-current", "page");

        const dot = marker.kind === "church"
          ? (() => {
              const icon = document.createElement("img");
              icon.className = "church-marker-icon";
              icon.src = "../../images/icons/church-marker.png";
              icon.alt = "";
              icon.width = markerSettings.church.iconWidth;
              icon.height = markerSettings.church.iconHeight;
              icon.style.width = markerSettings.church.iconWidth + "px";
              icon.style.height = markerSettings.church.iconHeight + "px";
              return icon;
            })()
          : (() => {
              const icon = document.createElement("span");
              icon.className = "village-marker-dot";
              icon.style.width = markerSettings.place.diameter + "px";
              icon.style.height = markerSettings.place.diameter + "px";
              icon.style.borderWidth = markerSettings.place.strokeWidth + "px";
              return icon;
            })();
        const label = document.createElement("span");
        label.className = "village-marker-name";
        label.textContent = marker.name;
        if (marker.kind === "church") markerElement.append(label, dot);
        else markerElement.append(dot, label);
        markerContainer.append(markerElement);

        const villageOverlay = new ol.Overlay({
          element: markerElement,
          positioning: marker.kind === "church" ? "center-right" : "center-left",
          offset: marker.kind === "church"
            ? [dot.offsetWidth / 2, markerSettings.church.labelOffsetY]
            : [-dot.offsetWidth / 2, 0],
          stopEvent: active
        });
        villageOverlay.setPosition(ol.proj.fromLonLat([marker.longitude, marker.latitude]));
        map.addOverlay(villageOverlay);
        cardMarkerEntries.push({ marker, element: markerElement, iconElement: dot, labelElement: label, active, overlay: villageOverlay });
        if (marker.kind === "church") dot.addEventListener("load", () => requestAnimationFrame(updateCardClusters), { once: true });
      }
      requestAnimationFrame(updateCardClusters);
    } catch (error) {
      console.error("Не удалось загрузить маркеры населённых пунктов.", error);
    }
  };

  loadMapMarkers();
</script>`;
const renderSourceViewer = () => `
<dialog class="source-viewer-dialog" id="source-viewer-dialog" aria-label="Просмотр фрагмента книги">
  <div class="source-viewer-header">
    <strong id="source-viewer-title">Фрагмент книги</strong>
    <button type="button" class="source-viewer-close" data-source-viewer-close>Закрыть</button>
  </div>
  <iframe id="source-viewer-frame" title="Фрагмент книги"></iframe>
  <a id="source-viewer-open-book" target="_blank" rel="noopener">Открыть книгу целиком</a>
</dialog>
<script>
  (() => {
    const dialog = document.querySelector("#source-viewer-dialog");
    const frame = document.querySelector("#source-viewer-frame");
    const title = document.querySelector("#source-viewer-title");
    const openBook = document.querySelector("#source-viewer-open-book");
    document.addEventListener("click", (event) => {
      const trigger = event.target.closest("[data-source-viewer]");
      if (!trigger) return;
      title.textContent = trigger.dataset.sourceLabel || "Фрагмент книги";
      frame.src = trigger.dataset.bookUrl;
      openBook.href = trigger.dataset.bookUrl;
      dialog.showModal();
    });
    document.querySelector("[data-source-viewer-close]").addEventListener("click", () => {
      dialog.close();
      frame.removeAttribute("src");
    });
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close();
    });
  })();
</script>`;
const renderSourceWindowSizing = () => `<script>
  (() => {
    ${supplementaryWindowPart}
    const frameIsVisible = (frame) => frame.getBoundingClientRect().width > 0
      && frame.getBoundingClientRect().height > 0;
    const setFrameHeight = (frame, height) => {
      if (!frameIsVisible(frame) || !Number.isFinite(height) || height <= 2) return;
      const window = frame.closest(".source-document-window");
      if (window) {
        const fragmentHeight = Math.ceil(height);
        window.dataset.fragmentHeight = String(fragmentHeight);
        window.style.height = fragmentHeight + "px";
      }
    };
    const resizeToFragment = (frame) => {
      if (!frameIsVisible(frame)) return;
      try {
        const document = frame.contentDocument;
        const { fragmentAnchor, fragmentEndAnchor = fragmentAnchor } = frame.dataset;
        const supplementaryStart = supplementaryWindowPart(document, fragmentAnchor, true);
        const supplementaryEnd = supplementaryWindowPart(document, fragmentEndAnchor);
        if (supplementaryStart && supplementaryEnd) {
          setFrameHeight(frame, supplementaryEnd.getBoundingClientRect().bottom - supplementaryStart.getBoundingClientRect().top + 2);
          return;
        }
        const target = document?.getElementById(fragmentAnchor);
        const endTarget = document?.getElementById(fragmentEndAnchor);
        if (target?.matches("p") && endTarget?.matches("p")) {
          setFrameHeight(frame, endTarget.getBoundingClientRect().bottom - target.getBoundingClientRect().top + 2);
          return;
        }
        const fragment = endTarget?.closest("section.place-record, section.record");
        if (!target || !fragment) return;
        const ownHeading = (element) => element?.matches("h1,h2,h3,h4,h5,h6")
          ? element
          : element?.querySelector(":scope > h1, :scope > h2, :scope > h3, :scope > h4, :scope > h5, :scope > h6") ?? element;
        const targetHeading = ownHeading(target);
        const endHeading = ownHeading(endTarget);
        const headings = [...fragment.querySelectorAll("h1,h2,h3,h4,h5,h6")];
        const endHeadingIndex = headings.indexOf(endHeading);
        const currentPlaceHeadingIndex = endHeading.classList.contains("place-heading")
          ? endHeadingIndex
          : headings.findIndex((heading, index) => index >= endHeadingIndex && heading.classList.contains("place-heading"));
        const nextHeading = headings
          .slice(currentPlaceHeadingIndex + 1)
          .find((heading) => heading.classList.contains("place-heading"));
        const boundary = nextHeading?.getBoundingClientRect().top;
        let bottom = targetHeading.getBoundingClientRect().bottom;
        for (const element of fragment.querySelectorAll("*")) {
          const rect = element.getBoundingClientRect();
          if (boundary !== undefined && (rect.top >= boundary || rect.bottom > boundary)) continue;
          bottom = Math.max(bottom, rect.bottom);
        }
        const height = bottom - target.getBoundingClientRect().top + 2;
        setFrameHeight(frame, height);
      } catch (error) {
        console.warn("Не удалось определить высоту фрагмента источника.", error);
      }
    };
    const scrollToFragment = (frame) => {
      if (!frameIsVisible(frame)) return false;
      try {
        const document = frame.contentDocument;
        const target = supplementaryWindowPart(document, frame.dataset.fragmentAnchor, true)
          ?? document?.getElementById(frame.dataset.fragmentAnchor);
        if (!target || !frame.contentWindow) return false;
        const targetTop = frame.contentWindow.scrollY + target.getBoundingClientRect().top;
        frame.contentWindow.scrollTo({ top: targetTop, left: 0, behavior: "auto" });
        return true;
      } catch (error) {
        console.warn("Не удалось вернуться к фрагменту источника.", error);
        return false;
      }
    };
    const revealFrameAtFragment = (frame) => {
      if (scrollToFragment(frame)) frame.classList.add("source-fragment-ready");
    };
    addEventListener("message", (event) => {
      if (event.origin !== location.origin || event.data?.type !== "belozerye-source-fragment") return;
      for (const frame of document.querySelectorAll(".source-document-window iframe")) {
        if (event.source === frame.contentWindow && event.data.anchor === frame.dataset.fragmentAnchor && event.data.endAnchor === (frame.dataset.fragmentEndAnchor ?? frame.dataset.fragmentAnchor)) {
          setFrameHeight(frame, event.data.height);
        }
      }
    });
    for (const frame of document.querySelectorAll(".source-document-window iframe")) {
      let preparationTimers = [];
      const prepareFrame = () => {
        preparationTimers.forEach(clearTimeout);
        const prepare = () => {
          if (!frameIsVisible(frame)) return;
          resizeToFragment(frame);
          requestAnimationFrame(() => revealFrameAtFragment(frame));
        };
        requestAnimationFrame(() => requestAnimationFrame(prepare));
        preparationTimers = [150, 550, 1500].map(delay => setTimeout(prepare, delay));
      };
      frame.addEventListener("load", prepareFrame);
      let previousWidth = 0;
      new ResizeObserver(([entry]) => {
        if (entry.contentRect.width === previousWidth) return;
        previousWidth = entry.contentRect.width;
        prepareFrame();
      }).observe(frame.closest(".source-document-window"));
      frame.closest(".source-details")?.addEventListener("toggle", (event) => {
        if (event.currentTarget.open) prepareFrame();
      });
      if (frame.contentDocument?.getElementById(frame.dataset.fragmentAnchor)) prepareFrame();
    }
    document.addEventListener("click", (event) => {
      const button = event.target.closest("[data-return-to-fragment]");
      if (!button) return;
      const frame = button.closest(".source-fragment")?.querySelector("iframe");
      if (!frame) return;
      scrollToFragment(frame);
    });
    for (const button of document.querySelectorAll(".source-match-info-button")) {
      button.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
      });
      button.addEventListener("keydown", (event) => {
        if (event.key === "Escape") button.blur();
      });
    }
    for (const handle of document.querySelectorAll("[data-source-resize]")) {
      handle.addEventListener("dblclick", () => {
        const window = handle.closest(".source-fragment")?.querySelector(".source-document-window");
        const initialHeight = Number(window?.dataset.fragmentHeight);
        if (window && initialHeight > 0) window.style.height = initialHeight + "px";
      });
      handle.addEventListener("pointerdown", (event) => {
        const window = handle.closest(".source-fragment")?.querySelector(".source-document-window");
        if (!window) return;
        event.preventDefault();
        const startY = event.clientY;
        const startHeight = window.getBoundingClientRect().height;
        const minimumHeight = Number(window.dataset.fragmentHeight) || 1;
        const resize = (moveEvent) => {
          window.style.height = Math.max(minimumHeight, startHeight + moveEvent.clientY - startY) + "px";
        };
        const finish = () => handle.removeEventListener("pointermove", resize);
        handle.setPointerCapture(event.pointerId);
        handle.addEventListener("pointermove", resize);
        handle.addEventListener("pointerup", finish, { once: true });
        handle.addEventListener("pointercancel", finish, { once: true });
      });
    }
  })();
</script>`;
const fillTemplate = (source, values) => {
  let result = source;
  for (const [key, value] of Object.entries(values)) result = result.replaceAll(`{{${key}}}`, value);
  const unresolved = result.match(/{{[A-Z0-9_]+}}/g);
  if (unresolved) throw new Error(`Не заполнены поля шаблона: ${unresolved.join(", ")}`);
  return result.replace(/[ \t]+(?=\r?$)/gmu, "");
};
const renderContextHistory = (mentions, valuesForContext, {
  omitGeneralAffiliations = false, formatValues = (values) => values, supplementary = []
} = {}) => {
  const grouped = new Map();
  const add = (period, value, position) => {
    if (!value) return;
    const group = grouped.get(period) ?? { period, values: new Set(), position, year: sourceYearValue(period) };
    group.values.add(value);
    group.position = Math.min(group.position, position);
    grouped.set(period, group);
  };
  for (const [index, mention] of mentions.entries()) {
    const fragment = fragmentsById.get(mention.fragment_id);
    const book = booksById.get(fragment.book_id);
    for (const item of valuesForContext(mention.source_context ?? {}, mention)) {
      const value = typeof item === "string" ? item : item?.value;
      const period = typeof item === "string" ? book.year : item?.period ?? book.year;
      add(period, value, index);
    }
  }
  for (const [index, { period, value }] of supplementary.entries()) {
    add(period, value, mentions.length + index);
  }
  return [...grouped.values()]
    .sort((left, right) => left.year - right.year || left.position - right.position)
    .map(({ period, values }) => {
      let labels = formatValues([...values]);
      if (omitGeneralAffiliations) {
        const units = (label) => label.split(/\s*[·/]\s*/u);
        labels = labels.filter((label) => !labels.some((other) => {
          const ownUnits = units(label);
          const otherUnits = units(other);
          return otherUnits.length > ownUnits.length && ownUnits.every((unit) => otherUnits.includes(unit));
        }));
        const affiliationsByParent = new Map();
        for (const label of labels) {
          const boundary = label.lastIndexOf(" · ");
          const parent = boundary < 0 ? "" : label.slice(0, boundary);
          const children = boundary < 0 ? label : label.slice(boundary + 3);
          const group = affiliationsByParent.get(parent) ?? new Set();
          for (const child of children.split(" / ")) group.add(child);
          affiliationsByParent.set(parent, group);
        }
        labels = [...affiliationsByParent].map(([parent, children]) =>
          `${parent ? `${parent} · ` : ""}${[...children].join(" / ")}`);
      }
      return `${escapeHtml(period)} — ${labels.map(escapeHtml).join("; ")}`;
    });
};
const formatLandOwnershipLabels = (categories) => {
  const ownersByLabel = new Map();
  for (const { label, owners } of categories) {
    const names = ownersByLabel.get(label) ?? new Set();
    for (const owner of owners ?? []) names.add(owner);
    ownersByLabel.set(label, names);
  }
  return [...ownersByLabel].map(([label, names]) =>
    names.size ? `${label}: ${[...names].join(", ")}` : label
  );
};
const renderOverviewItems = (items) => items.map((item) => `        <li>${item}</li>`).join("\n");
const renderQuotedFragment = (mention, mergedMentions = []) => {
  const fragment = fragmentsById.get(mention.fragment_id);
  const book = booksById.get(fragment.book_id);
  const place = placesById.get(mention.place_id);
  const fragmentAnchor = fragment.id;
  const selfLinkPattern = new RegExp(
    `<a\\b([^>]*\\s)?href="\\.\\.\\/\\.\\.\\/places\\/${escapeRegex(place.id)}\\/"[^>]*>([\\s\\S]*?)<\\/a>`,
    "giu"
  );
  const sourceFragmentHref = `../../books/${encodeURIComponent(book.id)}/#${encodeURIComponent(fragmentAnchor)}`;
  const fragmentHtml = fragment.html?.replace(
    selfLinkPattern,
    (_match, attributes = "", content) => fragment.link_self_reference_to_source
      ? `<a${attributes ?? ""}href="${sourceFragmentHref}">${content}</a>`
      : content
  ) ?? "";
  const mergedHtml = mergedMentions.map((mergedMention) => {
    const mergedFragment = fragmentsById.get(mergedMention.fragment_id);
    const mergedAnchor = mergedFragment.id;
    const mergedPunctuation = mergedMention.source_punctuation ?? ",";
    const mergedFragmentHtml = mergedFragment.html?.replace(selfLinkPattern, "$2") ?? "";
    return `<div class="merged-fragment"><h3 class="place-heading merged-place-heading"><a href="../../books/${encodeURIComponent(book.id)}/#${encodeURIComponent(mergedAnchor)}">${escapeHtml(mergedMention.source_name)}</a><span class="heading-comma">${escapeHtml(mergedPunctuation)}</span></h3>${mergedPunctuation ? " " : ""}${mergedFragmentHtml}</div>`;
  }).join("\n");
  return `          <div class="transcription-fragment${fragment.hide_source_heading ? " is-headingless" : ""}" data-book-id="${escapeHtml(book.id)}">
            <span class="page-mark">${escapeHtml(formatFolioMark(fragment.folio, book))}</span>
            ${fragment.hide_source_heading ? "" : `<h3 class="place-heading"><a href="../../books/${encodeURIComponent(book.id)}/#${encodeURIComponent(fragmentAnchor)}">${escapeHtml(mention.source_name)}</a></h3>`}${fragmentHtml || mergedHtml ? `<div class="village-lines">${fragmentHtml}${mergedHtml}</div>` : ""}
          </div>`;
};
const renderQuotedFragments = (sourceMentions) => {
  const groups = [];
  for (const mention of sourceMentions) {
    const fragment = fragmentsById.get(mention.fragment_id);
    if (fragment.merge_with_previous && groups.length > 0) {
      groups.at(-1).mergedMentions.push(mention);
    } else {
      groups.push({ mention, mergedMentions: [] });
    }
  }
  return groups
    .map(({ mention, mergedMentions }) => renderQuotedFragment(mention, mergedMentions))
    .join("\n\n");
};
const renderSourceWindow = ({ url, label, targetAnchor, endAnchor, windowHeight }) => `<div class="source-content-card">
            <div class="source-fragment">
              <section class="source-document-window" aria-label="${escapeHtml(label)}" style="height:${windowHeight}px">
                <iframe src="${url}" title="${escapeHtml(label)}" loading="lazy" data-fragment-anchor="${escapeHtml(targetAnchor)}" data-fragment-end-anchor="${escapeHtml(endAnchor)}"></iframe>
              </section>
              <div class="source-resize-handle" data-source-resize role="separator" aria-orientation="horizontal" aria-label="Потяните нижнюю границу вниз, чтобы увеличить окно" title="Потяните нижнюю границу вниз, чтобы увеличить окно"></div>
              <button class="source-fragment-reset" type="button" data-return-to-fragment aria-label="Вернуться к фрагменту" title="Вернуться к фрагменту"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 2.5 11h2.25v9h14.5v-9h2.25L12 3Z"/></svg></button>
            </div>
          </div>`;

const renderSourceGroup = (sourceMentions, index, openPlaceId) => {
  const firstMention = sourceMentions[0];
  const book = booksById.get(fragmentsById.get(firstMention.fragment_id).book_id);
  const headingId = `source-${index + 1}`;
  const probableMentions = sourceMentions.filter((mention) => mention.match_reliability === "probable" && mention.match_reason?.trim());
  const matchReasons = [...new Set(probableMentions.map((mention) => mention.match_reason.trim()))];
  const editorialNotes = new Map();
  for (const mention of sourceMentions) {
    const note = fragmentsById.get(mention.fragment_id).editorial_note;
    if (note?.text) editorialNotes.set(note.text, note);
  }
  const infoParts = matchReasons.map(escapeHtml);
  for (const note of editorialNotes.values()) {
    const citation = note.source_url?.startsWith("https://") && note.source_label
      ? ` <a href="${escapeHtml(note.source_url)}">${escapeHtml(note.source_label)}</a>.`
      : "";
    infoParts.push(`${escapeHtml(note.text)}${citation}`);
  }
  const infoLabel = editorialNotes.size ? "Пояснение к источнику" : "Предположительное сопоставление";
  const matchInfo = infoParts.length ? `<span class="source-match-info">
            <button class="source-match-info-button" type="button" aria-label="${infoLabel}" aria-describedby="${headingId}-match-reason">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16.5h.01"/></svg>
            </button>
            <span class="source-match-tooltip" id="${headingId}-match-reason"${editorialNotes.size ? "" : ' role="tooltip"'}>${infoParts.join("<br>")}</span>
          </span>` : "";
  const sourceWindowGroups = [];
  for (const mention of sourceMentions) {
    const fragment = fragmentsById.get(mention.fragment_id);
    if (fragment.merge_with_previous && sourceWindowGroups.length > 0) sourceWindowGroups.at(-1).push(mention);
    else sourceWindowGroups.push([mention]);
  }
  const sourceWindows = sourceWindowGroups.map((windowMentions) => {
    const mention = windowMentions[0];
    const fragment = fragmentsById.get(mention.fragment_id);
    const targetAnchor = fragment.source_context_paragraph_id ?? fragment.source_context_heading_id ?? fragment.source_heading_id ?? fragment.id;
    const lastMention = windowMentions.at(-1);
    const lastFragment = fragmentsById.get(lastMention.fragment_id);
    const endAnchor = fragment.source_context_paragraph_only ? targetAnchor : lastFragment.id;
    const label = mention.source_name;
    // The height is based on the former quotation size so the frame occupies
    // the same card space while allowing the full source text to be scrolled.
    const textLength = windowMentions.reduce((total, item) => {
      const itemFragment = fragmentsById.get(item.fragment_id);
      return total + plainText(itemFragment.html ?? "").length + String(item.source_name ?? "").length;
    }, 0);
    const windowHeight = Math.max(230, Math.min(540, 135 + Math.ceil(textLength / 52) * 24));
    const bookUrl = `../../books/${encodeURIComponent(book.id)}/?embed=1&view=fragment-layout-8&revision=${bookRevisions.get(book.id)}&end=${encodeURIComponent(endAnchor)}&place=${encodeURIComponent(openPlaceId)}&fragment=${encodeURIComponent(targetAnchor)}`;
    return renderSourceWindow({ url: bookUrl, label, targetAnchor, endAnchor, windowHeight });
  }).join("\n");
  const sourceContent = sourceWindows;
  return `
    <section class="mention-card" aria-labelledby="${headingId}">

      <details class="source-details">

        <summary>
          <span class="source-summary-copy">
            <span id="${headingId}" class="source-title">
              <a href="../../books/${encodeURIComponent(book.id)}/">
                ${escapeHtml(book.short_title)}
              </a>
            </span>
          </span>
          ${matchInfo}
        </summary>

        <div class="source-body">

${sourceContent}

        </div>

      </details>
    </section>`;
};

const supplementaryDocuments = new Map(await Promise.all(supplementarySources.map(async ({ id }) => {
  if (!/^\d{4}$/u.test(id)) throw new Error(`У источника ${id} должен быть четырёхзначный номер.`);
  const html = await readFile(path.join(root, "content", "sources", id, "index.html"), "utf8");
  const fragments = new Map();
  let previous;
  for (const { 0: markup, 1: tag, 2: anchor, index } of html.matchAll(/<(p|section)\b[^>]*\bdata-card-fragment="([^"]+)"[^>]*>[\s\S]*?<\/\1>/gu)) {
    const follows = tag === "p" && previous?.tag === "p" && !html.slice(previous.end, index).trim()
      ? previous.anchor : null;
    fragments.set(anchor, { position: index, textLength: plainText(markup).length, follows });
    previous = { tag, anchor, end: index + markup.length };
  }
  const revision = createHash("sha256").update(bookRendererRevision).update(html).digest("hex").slice(0, 12);
  return [id, { html, fragments, revision }];
})));

const supplementaryMentionUrl = (mention) =>
  `../../sources/${encodeURIComponent(mention.source_id)}/#${encodeURIComponent(mention.source_anchor)}`;

const renderSupplementaryMentions = (mentions, openPlaceId = null) =>
  [...Map.groupBy(mentions, (mention) => mention.source_id)].map(([sourceId, sourceMentions]) => {
    const source = supplementaryDocuments.get(sourceId);
    const excerpts = sourceMentions.map((mention) => {
      const fragment = source?.fragments.get(mention.source_anchor);
      if (!fragment) throw new Error(`В источнике ${sourceId} отсутствует фрагмент ${mention.source_anchor}.`);
      return { mention, fragment };
    }).sort((left, right) => left.fragment.position - right.fragment.position);
    const first = excerpts[0].mention;
    const windows = [];
    for (const excerpt of excerpts) {
      const previous = windows.at(-1);
      if (previous && (excerpt.mention.merge_with_previous ||
        excerpt.fragment.follows === previous.at(-1).mention.source_anchor)) previous.push(excerpt);
      else windows.push([excerpt]);
    }
    const content = windows.map((group) => {
      const { source_anchor: targetAnchor, source_name: label } = group[0].mention;
      const endAnchor = group.at(-1).mention.source_anchor;
      const placeParameter = openPlaceId ? `&place=${encodeURIComponent(openPlaceId)}` : "";
      const url = `../../sources/${encodeURIComponent(sourceId)}/?embed=1&view=fragment-layout-8&revision=${source.revision}&end=${encodeURIComponent(endAnchor)}${placeParameter}&fragment=${encodeURIComponent(targetAnchor)}`;
      const textLength = group.reduce((total, { fragment }) => total + fragment.textLength, 0);
      const windowHeight = Math.max(230, Math.min(540, 135 + Math.ceil(textLength / 52) * 24));
      return renderSourceWindow({ url, label, targetAnchor, endAnchor, windowHeight });
    }).join("\n");
    return { year: first.year, html: `<section class="mention-card"><details class="source-details">
      <summary><span class="source-summary-copy"><span class="source-title"><a href="${supplementaryMentionUrl(first)}">${escapeHtml(first.short_title)}</a></span></span></summary>
      <div class="source-body">${content}</div>
    </details></section>` };
  });

const renderCardSources = (bookSources, supplementaryMentions, openPlaceId = null) =>
  [...bookSources, ...renderSupplementaryMentions(supplementaryMentions, openPlaceId)]
    .sort((left, right) => sourceYearValue(left.year) - sourceYearValue(right.year))
    .map(({ html }) => html).join("\n");

const expectedFiles = new Map();
expectedFiles.set(path.join(root, "dist", "book-revisions.json"), JSON.stringify(
  Object.fromEntries(books.map((book) => [book.id, bookRevisions.get(book.id)])), null, 2
) + "\n");
expectedFiles.set(path.join(root, "dist", "404.html"), notFoundTemplate);
expectedFiles.set(path.join(root, "dist", "_headers"), responseHeaders);
const book1544 = books.find((book) => book.id === "0001");
if (book1544) {
  const book1544Path = path.join(root, "dist", "books", book1544.id, "index.html");
  expectedFiles.set(book1544Path, bookHtmlByPath.get(book1544Path));
}
const mapMarkerData = [...mapPlaces.map((marker) => ({
  id: marker.place.id,
  slug: marker.place.id,
  name: mainPlaceName(marker.place),
  kind: "place",
  longitude: marker.longitude,
  latitude: marker.latitude
})), ...mapChurches.map((marker) => ({
  id: marker.church.id,
  slug: marker.church.id,
  name: marker.church.name,
  kind: "church",
  longitude: marker.longitude,
  latitude: marker.latitude
}))];
const mapFilterMetadata = (placeId, additionalSources = []) => {
  const placeMentions = [...mentions.filter((mention) => mention.place_id === placeId), ...additionalSources];
  const supplementaryMentions = supplementaryPlaceMentions.get(placeId) ?? [];
  const booksForPlace = new Set();
  const administrative = new Set();
  const administrativeRecords = [];
  const yearsByBook = new Map();
  const landRecords = [];
  for (const mention of placeMentions) {
    const fragment = fragmentsById.get(mention.fragment_id);
    if (fragment) booksForPlace.add(fragment.book_id);
    const context = mention.source_context ?? {};
    const categories = (context.land_categories ?? [context.land_category]).filter((category) => category?.label);
    const bookYear = fragment ? booksById.get(fragment.book_id)?.year : null;
    const administrativePeriod = fragment?.administrative_context_display_period;
    const explicitPeriods = [
      administrativePeriod,
      ...categories.map((category) => category.display_period)
    ].filter(Boolean).map(String);
    const years = [...new Set(explicitPeriods.length ? explicitPeriods : (bookYear ? [String(bookYear)] : []))];
    if (fragment) {
      const bookYears = yearsByBook.get(fragment.book_id) ?? yearsByBook.set(fragment.book_id, new Set()).get(fragment.book_id);
      years.forEach((year) => bookYears.add(year));
    }
    for (const key of ["uezd", "stan", "prikaz", "volost", "selo", "subdivision"]) {
      for (const value of [context[key] ?? []].flat()) administrative.add(value);
    }
    const hasAdministrativeContext = context.uezd || context.stan || context.prikaz || context.volost || context.selo || context.subdivision;
    const administrativeYear = String(administrativePeriod ?? bookYear ?? "");
    if (fragment && hasAdministrativeContext && administrativeYear) {
      yearsByBook.get(fragment.book_id).add(administrativeYear);
      const subdivisions = [context.subdivision ?? []].flat();
      const volost = context.volost ?? (subdivisions.includes("Сизма") ? "Сизма" : null);
      const children = subdivisions.filter((subdivision) => subdivision !== "Сизма");
      const isKey = (name) => /(?:^|\s)ключ$/iu.test(name ?? "");
      const explicitKeys = subdivisions.filter(isKey);
      for (const subdivision of children.length ? children : [null]) {
        const selo = context.selo ?? null;
        const path = (context.subdivision_paths ?? []).find((path) => path.at(-1) === subdivision) ?? [subdivision];
        const child = path.find(isKey) ?? (explicitKeys.length === 1 ? explicitKeys[0] : null);
        const localSubdivision = subdivision && !isKey(subdivision) ? subdivision : null;
        administrativeRecords.push({
          book: fragment.book_id,
          year: administrativeYear,
          uezd: context.uezd ?? null,
          uezd_label: context.uezd ? `${context.uezd} уезд` : null,
          stan: context.stan ?? null,
          stan_label: context.stan ? `${context.stan} стан` : null,
          prikaz: context.prikaz ?? null,
          prikaz_label: context.prikaz ? `${context.prikaz} приказ` : null,
          volost,
          volost_label: context.volost ? (context.volost_label ? `${context.volost_label[0].toLocaleUpperCase("ru-RU")}${context.volost_label.slice(1)}` : `${context.volost} волость`) : volost,
          child: child ? context.subdivision_labels?.[child] ?? child : null,
          child_label: child ? context.subdivision_labels?.[child] ?? formatSubdivision(child) : null,
          subdivision: localSubdivision,
          subdivision_label: localSubdivision ? context.subdivision_labels?.[localSubdivision] ?? formatSubdivision(localSubdivision) : null,
          selo,
          selo_label: context.selo_label ?? (selo ? `Село ${selo}` : null)
        });
      }
    }
    if (fragment) {
      for (const category of categories) {
        const year = String(category.display_period ?? bookYear ?? "");
        if (year) yearsByBook.get(fragment.book_id).add(year);
        landRecords.push({ book: fragment.book_id, year, label: category.label, owners: category.owners ?? [] });
      }
    }
  }
  for (const mention of supplementaryMentions) {
    const sourceId = mention.source_id;
    const sourceYear = String(mention.evidence_year ?? mention.year ?? "");
    if (!sourceId) continue;
    booksForPlace.add(sourceId);
    if (sourceYear) {
      const sourceYears = yearsByBook.get(sourceId) ?? yearsByBook.set(sourceId, new Set()).get(sourceId);
      sourceYears.add(sourceYear);
    }
    if (mention.administrative_label && sourceYear) {
      const record = {
        book: sourceId, year: sourceYear,
        uezd: null, uezd_label: null,
        stan: null, stan_label: null,
        prikaz: null, prikaz_label: null,
        volost: null, volost_label: null,
        child: null, child_label: null,
        subdivision: null, subdivision_label: null,
        selo: null, selo_label: null
      };
      for (const label of mention.administrative_label.split(/\s*·\s*/u)) {
        if (/\sуезд$/iu.test(label)) {
          record.uezd = label.replace(/\s+уезд$/iu, "");
          record.uezd_label = label;
          administrative.add(record.uezd);
        } else if (/\sстан$/iu.test(label)) {
          record.stan = label.replace(/\s+стан$/iu, "");
          record.stan_label = label;
          administrative.add(record.stan);
        } else if (/\sприказ$/iu.test(label)) {
          record.prikaz = label.replace(/\s+приказ$/iu, "");
          record.prikaz_label = label;
          administrative.add(record.prikaz);
        } else if (/\sволость$/iu.test(label)) {
          record.volost = label.replace(/\s+волость$/iu, "");
          record.volost_label = label;
          administrative.add(record.volost);
        } else if (/^село\s/iu.test(label)) {
          record.selo = label.replace(/^село\s+/iu, "");
          record.selo_label = label;
          administrative.add(record.selo);
        } else if (/\sключ$/iu.test(label)) {
          record.subdivision = label;
          record.subdivision_label = label;
          administrative.add(record.subdivision);
        }
      }
      administrativeRecords.push(record);
    }
    if (mention.land_category) {
      landRecords.push({
        book: sourceId,
        year: sourceYear,
        label: mention.land_category,
        owners: mention.land_owner ? [mention.land_owner] : []
      });
    }
  }
  return {
    books: [...booksForPlace], administrative: [...administrative],
    years_by_book: Object.fromEntries([...yearsByBook].map(([book, values]) => [book, [...values]])),
    administrative_records: administrativeRecords,
    land_records: landRecords
  };
};
const mapPlacesById = new Map(mapPlaces.map((marker) => [marker.place.id, marker]));
const mapFilterData = [
  ...places.map((place) => {
    const marker = mapPlacesById.get(place.id);
    const metadata = mapFilterMetadata(place.id);
    const historicalNames = (place.name_states ?? []).flatMap((state) => {
      const mention = mentionsById.get(state.source_mention_id);
      const fragment = fragmentsById.get(mention?.fragment_id);
      const year = state.display_period ?? state.observed_year;
      if (!fragment || !year || state.assertion_kind === "editorial") return [];
      return [{ book: fragment.book_id, year: String(year), ...historicalPlaceName(state) }];
    });
    for (const { book, year } of historicalNames) {
      const years = metadata.years_by_book[book] ??= [];
      if (!years.includes(year)) years.push(year);
    }
    return {
      id: place.id, slug: place.id, name: mainPlaceName(place), kind: "place",
      type: place.type.label, longitude: marker?.longitude, latitude: marker?.latitude,
      historical_names: historicalNames,
      ...metadata
    };
  }),
  ...mapChurches.map((marker) => {
    const locationPlace = placesById.get(marker.church.location_place_id);
    const churchSources = churchSourcesByChurchId.get(marker.church.id) ?? [];
    const additionalSources = churchSources.flatMap((source) => {
      const context = fragmentAdministrativeContexts.get(source.fragment_id);
      return context ? [{ fragment_id: source.fragment_id, source_context: context }] : [];
    });
    const metadata = mapFilterMetadata(marker.church.location_place_id, additionalSources);
    // The location provides context, but only church sources attest the church's date.
    const churchYearsByBook = new Map();
    for (const source of churchSources) {
      const fragment = fragmentsById.get(source.fragment_id);
      if (!fragment) continue;
      metadata.books.push(fragment.book_id);
      const year = fragment.administrative_context_display_period ?? source.source_year;
      if (!year) continue;
      if (!churchYearsByBook.has(fragment.book_id)) churchYearsByBook.set(fragment.book_id, new Set());
      churchYearsByBook.get(fragment.book_id).add(String(year));
    }
    metadata.books = [...new Set(metadata.books)];
    metadata.years_by_book = Object.fromEntries([...churchYearsByBook].map(([book, years]) => [book, [...years]]));
    return {
      id: marker.church.id, slug: marker.church.id, name: marker.church.name, kind: "church",
      location_name: locationPlace ? mainPlaceName(locationPlace) : null,
      type: "Церковь", longitude: marker.longitude, latitude: marker.latitude, ...metadata
    };
  })
];
expectedFiles.set(
  path.join(root, "dist", "data", "place-markers.json"),
  `${JSON.stringify(mapMarkerData, null, 2)}\n`
);
const homeMapCounts = {
  all: mapMarkerData.length,
  place: mapMarkerData.filter((marker) => marker.kind === "place").length,
  church: mapMarkerData.filter((marker) => marker.kind === "church").length
};
expectedFiles.set(path.join(root, "dist", "js", "map-marker-settings.js"), mapMarkerSettings);
expectedFiles.set(path.join(root, "dist", "js", "map-link-navigation.js"), mapLinkNavigation);
expectedFiles.set(path.join(root, "dist", "js", "yandex-map.js"), fillTemplate(yandexMapTemplate, {
  YANDEX_MAPS_API_KEY: JSON.stringify(yandexMapsApiKey).replaceAll("<", "\\u003c")
}));
let mapPageHtml = fillTemplate(mapPageTemplate, {
  MAP_FILTER_DATA: JSON.stringify(mapFilterData).replaceAll("<", "\\u003c"),
  BOOK_OPTIONS: JSON.stringify([
    ...books.map((book) => ({ id: book.id, year: book.year, short_title: book.short_title })),
    ...supplementarySources.map((source) => ({ id: source.id, year: source.year, short_title: source.short_title }))
  ].toSorted((left, right) => parseInt(left.year, 10) - parseInt(right.year, 10))
    .map((source) => ({ value: source.id, label: source.short_title }))).replaceAll("<", "\\u003c"),
  YANDEX_MAPS_API_KEY: JSON.stringify(yandexMapsApiKey).replaceAll("<", "\\u003c"),
  DEV_IMAGERY_ENABLED: JSON.stringify(devImageryEnabled)
});
if (!devImageryEnabled) {
  mapPageHtml = mapPageHtml.replace(/\/\* DEV_(?:IMAGERY_(?:LAYER|SPREAD|UI)|COORD_EDITOR)_START \*\/[\s\S]*?\/\* DEV_(?:IMAGERY_(?:LAYER|SPREAD|UI)|COORD_EDITOR)_END \*\//gu, "")
    .replace(/^[\t ]+(?=\r?$)/gmu, "");
}
expectedFiles.set(path.join(root, "dist", "map", "index.html"), mapPageHtml);

const churovskoyeLocation = locations.features.find(
  (feature) => feature.properties?.place_id === "00003"
);
if (!churovskoyeLocation) throw new Error("Не найдены координаты Чуровского для центра карты Чуровской волости.");
const sudbitsyLocation = locations.features.find(
  (feature) => feature.properties?.place_id === "00019"
);
if (!sudbitsyLocation) throw new Error("Не найдены координаты Селища для обзора Судбиц.");

for (const place of places) {
  const placeMentions = mentions.filter((mention) => mention.place_id === place.id);
  const supplementaryMentions = supplementaryPlaceMentions.get(place.id) ?? [];
  if (!placeMentions.length && !supplementaryMentions.length) throw new Error(`У поселения ${place.id} нет ни одного упоминания.`);
  placeMentions.sort((a, b) => {
    const aFragment = fragmentsById.get(a.fragment_id);
    const bFragment = fragmentsById.get(b.fragment_id);
    const aBook = booksById.get(aFragment.book_id);
    const bBook = booksById.get(bFragment.book_id);
    return sourceYearValue(aBook.year) - sourceYearValue(bBook.year) || aFragment.order - bFragment.order;
  });
  const placeLocation = locations.features.find((feature) => feature.properties?.place_id === place.id);
  const isChurovskayaVolost = placeMentions.some(
    (mention) => /^чуровск/iu.test(String(mention.source_context?.volost ?? ""))
  );
  const isSudbitsy = placeMentions.some(
    (mention) => [mention.source_context?.subdivision ?? []].flat().includes("Судбицы")
  );
  const fallbackLocation = isSudbitsy ? sudbitsyLocation : isChurovskayaVolost ? churovskoyeLocation : null;
  const map = renderMap(placeLocation, fallbackLocation);
  const historicalNameMentions = placeMentions.sort((a, b) => {
    const aFragment = fragmentsById.get(a.fragment_id);
    const bFragment = fragmentsById.get(b.fragment_id);
    const aBook = booksById.get(aFragment.book_id);
    const bBook = booksById.get(bFragment.book_id);
    return sourceYearValue(aBook.year) - sourceYearValue(bBook.year) || aFragment.order - bFragment.order;
  });
  const namesByPeriod = new Map();
  const addHistoricalName = (period, { name, prefix = "" }, position) => {
    const group = namesByPeriod.get(period) ?? { period, names: new Map(), position, year: sourceYearValue(period) };
    group.names.set(prefix + name, { name, prefix });
    group.position = Math.min(group.position, position);
    namesByPeriod.set(period, group);
  };
  for (const state of place.name_states ?? []) {
    const period = state.display_period ?? state.observed_year;
    if (!period || state.assertion_kind === "editorial") continue;
    addHistoricalName(period, historicalPlaceName(state), state.position);
  }
  if (namesByPeriod.size === 0) {
    for (const [position, mention] of historicalNameMentions.entries()) {
      const fragment = fragmentsById.get(mention.fragment_id);
      const book = booksById.get(fragment.book_id);
      const formerName = formerPlaceName(mention.source_name);
      if (formerName) addHistoricalName(`до ${book.year}`, { name: formerName }, position);
      const names = place.name_variants?.length ? place.name_variants
        : [normalizedPlaceName(mention.historical_name_override ?? mention.source_name)];
      for (const name of names) addHistoricalName(book.year, { name }, position);
    }
  }
  const historicalNameParts = [...namesByPeriod.values()]
    .sort((left, right) => left.year - right.year || left.position - right.position)
    .map(({ period, names }) => {
      const entries = [...names.values()];
      const labels = entries.map(({ name, prefix }, index) =>
        (prefix === entries[index - 1]?.prefix ? "" : prefix) + name
      );
      return `${period} — ${labels.join("; ")}`;
    });
  const historicalNames = renderOverviewItems(historicalNameParts.map(escapeHtml));
  const administrativeAffiliations = renderContextHistory(placeMentions, (context, mention) => {
    const formatted = formatSourceContext(context);
    const fragment = fragmentsById.get(mention.fragment_id);
    const value = formatted || (fragment?.administrative_context_unknown ? "Не указана" : null);
    return [{ value, period: fragment?.administrative_context_display_period }];
  }, {
    omitGeneralAffiliations: true,
    supplementary: supplementaryMentions.filter((mention) => mention.administrative_label).map((mention) => ({
      period: mention.evidence_year ?? mention.year, value: mention.administrative_label
    }))
  });
  const landOwnerships = renderContextHistory(placeMentions, (context) =>
    (context.land_categories ?? [context.land_category])
      .map((category) => category?.label && ({
        value: category,
        period: category.display_period
      }))
      .filter(Boolean),
    {
      formatValues: formatLandOwnershipLabels,
      supplementary: supplementaryMentions.filter((mention) => mention.land_category).map((mention) => ({
        period: mention.evidence_year ?? mention.year,
        value: { label: mention.land_category, owners: mention.land_owner ? [mention.land_owner] : [] }
      }))
    }
  );
  const linkedChurches = churchesByLocationPlaceId.get(place.id) ?? [];
  const churchesOverview = linkedChurches.length === 0 ? "" : `
    <details class="overview">
      <summary><span class="overview-label">Церкви</span></summary>
      <ul class="overview-value">
${renderOverviewItems(linkedChurches.map((church) => {
  const years = [...new Set([
    ...(churchSourcesByChurchId.get(church.id) ?? []).map((source) => source.source_year),
    ...(supplementaryChurchMentions.get(church.id) ?? []).map((mention) => mention.year)
  ])]
    .sort((left, right) => sourceYearValue(left) - sourceYearValue(right));
  if (years.length === 0) throw new Error(`Для церкви ${church.id} не указан источник.`);
  const label = `<a href="../../churches/${encodeURIComponent(church.id)}/">${escapeHtml(churchCardDisplayName(church))}</a>`;
  return `${label} (${escapeHtml(years.join(", "))})`;
}))}
      </ul>
    </details>`;
  const sourceGroups = [];
  for (const mention of placeMentions) {
    const bookId = fragmentsById.get(mention.fragment_id).book_id;
    const group = sourceGroups.find((item) => item.bookId === bookId);
    if (group) group.mentions.push(mention);
    else sourceGroups.push({ bookId, mentions: [mention] });
  }
  if (!place.status?.label) throw new Error(`У поселения ${place.id} не заполнен статус.`);
  const name = mainPlaceName(place);
  const html = fillTemplate(template, {
    PAGE_CLASS: "place-card",
    PAGE_TITLE: escapeHtml(name),
    PLACE_DISPLAY_NAME: escapeHtml(name),
    PLACE_META_BLOCK: renderPlaceMeta(place, map),
    HISTORICAL_NAMES: historicalNames,
    ADMINISTRATIVE_AFFILIATIONS: renderOverviewItems(administrativeAffiliations),
    LAND_OWNERSHIPS: renderOverviewItems(landOwnerships),
    CHURCHES_OVERVIEW: churchesOverview,
    MENTION_SECTIONS: renderCardSources(sourceGroups.map((group, index) => ({
      year: booksById.get(group.bookId).year,
      html: renderSourceGroup(group.mentions, index, place.id)
    })), supplementaryMentions, place.id),
    MAP_SECTION: renderMapSection(place, map),
    MAP_SCRIPTS: `${renderMapScripts(place, map)}${renderSourceWindowSizing()}`
  }).replace(
    /\s*<details class="overview">\s*<summary><span class="overview-label">Административная принадлежность<\/span><\/summary>\s*<ul class="overview-value">\s*<\/ul>\s*<\/details>/u,
    ""
  );
  expectedFiles.set(path.join(root, "dist", "places", place.id, "index.html"), html);
}

const renderChurchCard = (church) => {
  const churchEntity = {
    id: church.id,
    name: churchCardDisplayName(church),
    status: { label: "не установлен" }
  };
  const mapLocation = Number.isFinite(church.longitude) && Number.isFinite(church.latitude)
    ? { geometry: { type: "Point", coordinates: [church.longitude, church.latitude] } }
    : null;
  const map = renderMap(mapLocation);
  const sources = churchSourcesByChurchId.get(church.id) ?? [];
  const supplementaryMentions = supplementaryChurchMentions.get(church.id) ?? [];
  if (!sources.length && !supplementaryMentions.length) throw new Error(`Для церкви ${church.id} не указан источник.`);
  const bookSources = sources.map((sourceItem) => {
    const fragmentAnchor = sourceItem.fragment_id;
    const encodedFragmentAnchor = encodeURIComponent(fragmentAnchor);
    const sourceUrl = `../../books/${encodeURIComponent(sourceItem.book_id)}/?embed=1&view=fragment-layout-8&revision=${bookRevisions.get(fragmentsById.get(sourceItem.fragment_id).book_id)}&end=${encodedFragmentAnchor}&fragment=${encodedFragmentAnchor}`;
    const sourceLink = `../../books/${encodeURIComponent(sourceItem.book_id)}/#${encodeURIComponent(sourceItem.source_anchor)}`;
    const html = `<section class="mention-card"><details class="source-details"><summary><span class="source-summary-copy"><span class="source-title"><a href="${sourceLink}">${escapeHtml(sourceItem.source_title)}</a></span></span></summary><div class="source-body"><div class="source-content-card"><div class="source-fragment"><section class="source-document-window" aria-label="Фрагмент источника" style="height:320px"><iframe src="${sourceUrl}" title="Фрагмент источника" loading="lazy" data-fragment-anchor="${escapeHtml(fragmentAnchor)}" data-fragment-end-anchor="${escapeHtml(fragmentAnchor)}"></iframe></section><div class="source-resize-handle" data-source-resize role="separator" aria-orientation="horizontal" aria-label="Потяните нижнюю границу вниз, чтобы увеличить окно" title="Потяните нижнюю границу вниз, чтобы увеличить окно"></div><button class="source-fragment-reset" type="button" data-return-to-fragment aria-label="Вернуться к фрагменту" title="Вернуться к фрагменту"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 2.5 11h2.25v9h14.5v-9h2.25L12 3Z"/></svg></button></div></div></div></details></section>`;
    return { year: sourceItem.source_year, html };
  });
  const locationPlace = placesById.get(church.location_place_id);
  const locationMeta = `<div class="place-location">
      ${placeLocationIcon}
      <div class="location-text">
        <span class="location-label">Местоположение</span>
        ${locationPlace
          ? `<a class="location-coordinates" href="../../places/${encodeURIComponent(locationPlace.id)}/">${escapeHtml(mainPlaceName(locationPlace))}</a>`
          : `<span class="location-coordinates">не установлено</span>`}
      </div>
    </div>`;
  return fillTemplate(template, {
    PAGE_CLASS: "church-card",
    PAGE_TITLE: escapeHtml(churchEntity.name),
    PLACE_DISPLAY_NAME: escapeHtml(churchEntity.name),
    PLACE_META_BLOCK: renderPlaceMeta(churchEntity, map, locationMeta, true),
    HISTORICAL_NAMES: "",
    ADMINISTRATIVE_AFFILIATIONS: "",
    LAND_OWNERSHIPS: "",
    CHURCHES_OVERVIEW: "",
    MENTION_SECTIONS: renderCardSources(bookSources, supplementaryMentions),
    MAP_SECTION: renderMapSection(churchEntity, map),
    MAP_SCRIPTS: `${renderMapScripts(churchEntity, map, true)}${renderSourceWindowSizing()}`
  })
    .replace(/\s*<details class="overview">\s*<summary><span class="overview-label">Названия<\/span><\/summary>\s*<ul class="overview-value">\s*<\/ul>\s*<\/details>/u, "")
    .replace(/\s*<details class="overview">\s*<summary><span class="overview-label">Административная принадлежность<\/span><\/summary>\s*<ul class="overview-value">\s*<\/ul>\s*<\/details>/u, "")
    .replace(/\s*<details class="overview">\s*<summary><span class="overview-label">Принадлежность земли<\/span><\/summary>\s*<ul class="overview-value">\s*<\/ul>\s*<\/details>/u, "");
};
for (const church of churches) {
  expectedFiles.set(path.join(root, "dist", "churches", church.id, "index.html"), renderChurchCard(church));
}

const bookUpdates = new Map();
const linkedPlaceHeadingFragments = new Set();
for (const mention of mentions) {
  const place = placesById.get(mention.place_id);
  const fragment = fragmentsById.get(mention.fragment_id);
  if (fragment.inline_place_mention || fragment.plain_source_lead) continue;
  if (linkedPlaceHeadingFragments.has(fragment.id)) continue;
  linkedPlaceHeadingFragments.add(fragment.id);
  const book = booksById.get(fragment.book_id);
  if (book.id === "0001") {
    if (fragment.content_class || fragment.hide_source_heading) continue;
    const bookPath = path.join(root, "dist", "books", book.id, "index.html");
    let html = bookUpdates.get(bookPath) ?? bookHtmlByPath.get(bookPath);
    const sectionPattern = new RegExp(`<section\\b[^>]*\\bid="${escapeRegex(fragment.source_heading_id)}"[^>]*>`, "iu");
    let sectionMatch = sectionPattern.exec(html);
    if (!sectionMatch) throw new Error(`Не найден исходный раздел ${fragment.source_heading_id} в книге ${book.id}.`);
    const updatedSectionOpening = sectionMatch[0].replace(/\bid="[^"]*"/iu, `id="${fragment.id}"`);
    html = html.slice(0, sectionMatch.index) + updatedSectionOpening + html.slice(sectionMatch.index + sectionMatch[0].length);
    sectionMatch[0] = updatedSectionOpening;
    const sectionCloseStart = html.indexOf("</section>", sectionMatch.index + sectionMatch[0].length);
    const sectionBody = html.slice(sectionMatch.index + sectionMatch[0].length, sectionCloseStart);
    const relativeHeading = /<h3\b[^>]*class="[^"]*\brecord-title\b[^"]*"[^>]*>/iu.exec(sectionBody);
    if (!relativeHeading) throw new Error(`Не найден исходный заголовок ${fragment.source_heading_id} в книге ${book.id}.`);
    const headingStart = sectionMatch.index + sectionMatch[0].length + relativeHeading.index;
    const headingOpenEnd = html.indexOf(">", headingStart);
    const headingCloseStart = html.indexOf("</h3>", headingOpenEnd);
    let headingInner = html.slice(headingOpenEnd + 1, headingCloseStart)
      .replace(/<a\b[^>]*>/giu, "")
      .replace(/<\/a>/giu, "");
    const punctuationIndex = headingInner.search(/<span\b[^>]*class="[^"]*\brecord-punctuation\b/iu);
    const titleHtml = punctuationIndex === -1 ? headingInner : headingInner.slice(0, punctuationIndex);
    const punctuationHtml = punctuationIndex === -1 ? "" : headingInner.slice(punctuationIndex);
    headingInner = `<a class="place-title-link" href="../../places/${place.id}/" data-astro-cid-zcak6nys>${titleHtml}</a>${punctuationHtml}`;
    html = html.slice(0, headingOpenEnd + 1) + headingInner + html.slice(headingCloseStart);
    bookUpdates.set(bookPath, html);
    continue;
  }
  if (book.manage_place_links === false) continue;
  const bookPath = path.join(root, "dist", "books", book.id, "index.html");
  let html = bookUpdates.get(bookPath) ?? bookHtmlByPath.get(bookPath);
  const headingId = fragment.source_heading_id ?? place.id;
  const headingPattern = new RegExp(`<h([1-6])\\b[^>]*\\bid="${escapeRegex(headingId)}"[^>]*>`, "iu");
  const headingMatch = headingPattern.exec(html);
  if (!headingMatch) throw new Error(`Не найден заголовок ${headingId} в книге ${book.id}.`);

  const sectionStart = html.lastIndexOf("<section", headingMatch.index);
  const sectionOpenEnd = html.indexOf(">", sectionStart);
  if (sectionStart === -1 || sectionOpenEnd === -1) throw new Error(`Не найден раздел ${headingId} в книге ${book.id}.`);
  const sectionOpening = html.slice(sectionStart, sectionOpenEnd + 1);
  if (!/class="[^"]*\bplace-record\b[^"]*"/iu.test(sectionOpening)) {
    throw new Error(`Заголовок ${headingId} находится вне раздела place-record.`);
  }
  const updatedSectionOpening = /\bid="[^"]*"/iu.test(sectionOpening)
    ? sectionOpening.replace(/\bid="[^"]*"/iu, `id="${fragment.id}"`)
    : sectionOpening.replace("<section", `<section id="${fragment.id}"`);
  html = html.slice(0, sectionStart) + updatedSectionOpening + html.slice(sectionOpenEnd + 1);

  const shiftedHeadingMatch = headingPattern.exec(html);
  const headingOpenEnd = html.indexOf(">", shiftedHeadingMatch.index);
  const headingCloseStart = html.indexOf(`</h${shiftedHeadingMatch[1]}>`, headingOpenEnd);
  let headingInner = html.slice(headingOpenEnd + 1, headingCloseStart);
  const placeHref = `../../places/${place.id}/`;
  const linkHtml = (content) => `<a class="place-title-link" href="${placeHref}" data-astro-cid-zcak6nys>${content}</a>`;
  headingInner = headingInner
    .replace(/<a\b[^>]*class="place-title-link"[^>]*>/giu, "")
    .replace(/<\/a>/giu, "");
  if (headingId === "0005-0043-heading") {
    const luzhkovoPattern = /(<span\b[^>]*>\s*деревне Лужкове\s*<\/span>)/iu;
    if (!luzhkovoPattern.test(headingInner)) {
      throw new Error(`Не найдено название Лужкова в заголовке ${fragment.id}.`);
    }
    headingInner = headingInner.replace(luzhkovoPattern, (_, content) => linkHtml(content));
  } else if (fragment.link_target_id) {
    const targetPattern = new RegExp(
      `<span\\b[^>]*\\bid="${escapeRegex(fragment.link_target_id)}"[^>]*>`,
      "iu"
    );
    const target = targetPattern.exec(headingInner);
    if (!target) {
      throw new Error(`Не найдена цель ссылки ${fragment.link_target_id} во фрагменте ${fragment.id}.`);
    }
    const start = target.index + target[0].length;
    let depth = 1;
    let end;
    for (const tag of headingInner.slice(start).matchAll(/<span\b[^>]*>|<\/span>/giu)) {
      depth += tag[0].startsWith("</") ? -1 : 1;
      if (depth === 0) {
        end = start + tag.index;
        break;
      }
    }
    if (end === undefined) throw new Error(`Незакрытая цель ссылки ${fragment.link_target_id}.`);
    headingInner = headingInner.slice(0, start) + linkHtml(headingInner.slice(start, end)) + headingInner.slice(end);
  } else {
    const commaIndex = headingInner.search(/<span\b[^>]*class="heading-comma"/iu);
    let titleHtml = commaIndex === -1 ? headingInner : headingInner.slice(0, commaIndex);
    const commaHtml = commaIndex === -1 ? "" : headingInner.slice(commaIndex);
    const outerSpan = /^(\s*<span\b[^>]*>)([\s\S]*)(<\/span>\s*)$/iu.exec(titleHtml);
    titleHtml = outerSpan
      ? `${outerSpan[1]}${linkHtml(outerSpan[2])}${outerSpan[3]}`
      : linkHtml(titleHtml);
    headingInner = `${titleHtml}${commaHtml}`;
  }
  html = html.slice(0, headingOpenEnd + 1) + headingInner + html.slice(headingCloseStart);
  bookUpdates.set(bookPath, html);
}

const locatedPlaceSlugs = new Set(locations.features
  .filter((feature) => feature.geometry.coordinates.every(Number.isFinite))
  .map((feature) => placesById.get(feature.properties.place_id)?.id)
  .filter(Boolean));
const bookLocationMarker = '<span class="book-place-location" role="img" aria-label="Есть координаты" title="Есть координаты"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg></span>';
const addBookLocationMarkers = (html) => html.replace(/<a\b[^>]*>[\s\S]*?<\/a>/gu, (link) => {
  const href = /\bhref="([^"]+)"/u.exec(link)?.[1];
  const slug = href && /(?:^|\/)places\/([^/?#]+)\/$/u.exec(href)?.[1];
  if (!slug) return link;
  const location = locatedPlaceSlugs.has(decodeURIComponent(slug)) ? bookLocationMarker : "";
  // A folio inside an inline note marks a break within the heading.
  if (/\bclass="[^"]*\bheading-inline-prose\b/u.test(link)) return `${link}${location}`;
  const folioPattern = /<span\b[^>]*class="[^"]*\bpage-mark\b[^"]*"[^>]*>[\s\S]*?<\/span>/gu;
  const folios = [...link.matchAll(folioPattern)];
  if (folios.some((folio) => plainText(link.slice(folio.index + folio[0].length)))) return `${link}${location}`;
  const titleLink = link.replace(folioPattern, "").replace(/\s+<\/a>$/u, "</a>");
  return `${titleLink}${location}${folios.length ? ` ${folios.map((folio) => folio[0]).join(" ")}` : ""}`;
});
const ensureBookCommaSpacing = (html) => {
  const tokens = html.match(/<script\b[^>]*>[\s\S]*?<\/script>|<style\b[^>]*>[\s\S]*?<\/style>|<[^>]*>|[^<]+/giu) ?? [];
  let precedingComma = -1;
  const startsWord = (text) => /^[\p{L}\p{N}(«“"']/u.test(text);
  const decimalBoundary = (before, after) => /\p{N},$/u.test(before) && /^\p{N}/u.test(after);
  for (let index = 0; index < tokens.length; index++) {
    const token = tokens[index];
    if (/^<(?:script|style)\b/iu.test(token)) { precedingComma = -1; continue; }
    if (token.startsWith("<")) continue;
    if (precedingComma !== -1 && startsWord(token) && !decimalBoundary(tokens[precedingComma], token)) {
      tokens[precedingComma] += " ";
    }
    tokens[index] = token.replace(/,(?=[\p{L}\p{N}(«“"'])/gu, (comma, offset) =>
      /\p{N}/u.test(token[offset - 1] ?? "") && /\p{N}/u.test(token[offset + 1]) ? comma : ", ");
    precedingComma = tokens[index].endsWith(",") ? index : -1;
  }
  return tokens.join("");
};

for (const [bookPath, html] of bookUpdates) expectedFiles.set(bookPath, html);
for (const book of books) {
  const bookPath = path.join(root, "dist", "books", book.id, "index.html");
  const html = bookUpdates.get(bookPath) ?? bookHtmlByPath.get(bookPath);
  expectedFiles.set(bookPath, ensureBookCommaSpacing(addBookLocationMarkers(addGlobalBookTypography(html))));
}

const homePath = path.join(root, "dist", "index.html");
const referenceBookHead = bookDocuments.get("0006").split("</head>", 1)[0];
const referenceBookStyles = [...referenceBookHead.matchAll(/<style\b[^>]*>[\s\S]*?<\/style>/gu)]
  .map(([style]) => style.replaceAll("parchment-seamless-v13.webp", "parchment-seamless-v14.webp")).join("\n");
const sourceDocumentItems = [];
for (const source of supplementarySources) {
  if (!/^\d{4}$/u.test(source.id)) throw new Error(`У источника ${source.id} должен быть четырёхзначный номер.`);
  const route = `sources/${source.id}`;
  const sourceDocumentHtml = supplementaryDocuments.get(source.id).html;
  const sourceWithLayout = addBookLayout(fillTemplate(sourceDocumentHtml, {
    BOOK_STYLES: referenceBookStyles,
    SHORT_TITLE: escapeHtml(source.short_title),
    FULL_TITLE: escapeHtml(source.full_title),
    ARCHIVE_REFERENCE: escapeHtml(source.archive_reference)
  }));
  const sourceWithNavigation = addGlobalBookTypography(addContentsLevelToggles(addChurchHighlighting(addEmbeddedBookMode(sourceWithLayout, { supplementary: true }))));
  expectedFiles.set(path.join(root, "dist", route, "index.html"),
    ensureBookCommaSpacing(addBookLocationMarkers(sourceWithNavigation)));
  sourceDocumentItems.push({ route, year: source.year, title: source.short_title, description: source.full_title });
}
const sourceItems = [...books.map((book) => ({
  route: `books/${encodeURIComponent(book.id)}`,
  year: book.year,
  title: book.short_title,
  description: book.id === "0002" ? "" : book.full_title
})), ...sourceDocumentItems];
const sourceListItems = sourceItems
  .sort((left, right) => Number.parseInt(left.year, 10) - Number.parseInt(right.year, 10))
  .map((source) => `          <article class="book-item">
            <span class="book-year">${escapeHtml(source.year)}</span>
            <div>
              <a class="book-title" href="../${escapeHtml(source.route)}/">${escapeHtml(source.title)}</a>
              ${source.description ? `<div class="book-description">${escapeHtml(source.description)}</div>` : ""}
            </div>
          </article>`).join("\n");
const homePlaceSearch = [...places]
  .sort((left, right) => mainPlaceName(left).localeCompare(mainPlaceName(right), "ru-RU"))
  .map((place) => ({
    slug: place.id,
    name: mainPlaceName(place),
    search: [...new Set([
      mainPlaceName(place),
      ...(place.name_variants ?? []),
      ...(place.name_states ?? []).map((state) => state.name)
    ].filter(Boolean))]
  }));
const normalizeUpdateHeading = (value) => plainText(value).replace(/[▾▸]/gu, "").replace(/[.,:;]+$/u, "").trim();
const renderBookUpdate = (entry, { rootPrefix = "./", compact = false } = {}) => {
  const documentRoute = entry.isSupplementarySource ? "sources" : "books";
  const bookHref = `${rootPrefix}${documentRoute}/${encodeURIComponent(entry.book.id)}/`;
  const documentHtml = entry.isSupplementarySource
    ? supplementaryDocuments.get(entry.book.id)?.html
    : bookDocuments.get(entry.book.id);
  const headings = [...(documentHtml ?? "").matchAll(/<h1\b([^>]*)>([\s\S]*?)<\/h1>/gu)]
    .map((match) => ({ id: /\bid="([^"]+)"/u.exec(match[1])?.[1], title: normalizeUpdateHeading(match[2]) }));
  const rangeLabel = entry.isSupplementarySource ? "С." : "Листы";
  const sections = entry.sections.map((section) => {
    const heading = headings.find((heading) => heading.title === normalizeUpdateHeading(section.title));
    const href = heading?.id ? `${bookHref}#${encodeURIComponent(heading.id)}` : bookHref;
    return `<li class="update-section"><a href="${href}">${escapeHtml(section.title)}</a><span class="update-folios">${rangeLabel} ${escapeHtml(section.folios)}</span></li>`;
  }).join("");
  const firstSection = entry.sections[0];
  const summary = `${firstSection.title} · ${entry.isSupplementarySource ? "С." : "л."} ${firstSection.folios}`;
  const description = entry.isSupplementarySource ? ""
    : compact ? `<p class="update-description">${escapeHtml(summary)}</p>` : `<ul class="update-sections">${sections}</ul>`;
  const heading = compact ? "h3" : "h2";
  const pageUpdatedDate = compact && entry.date === latestBookUpdates.get(entry.book.id)
    ? entry.book.page_updated_date : null;
  const date = pageUpdatedDate ?? entry.date;
  const dateLabel = pageUpdatedDate ? pageUpdatedDate.split("-").reverse().join(".") : entry.displayDate;
  return `<li class="update-item"><div class="update-meta"><time datetime="${escapeHtml(date)}">${escapeHtml(dateLabel)}</time>${entry.status ? `<span class="update-status">${escapeHtml(entry.status)}</span>` : ""}</div><article><${heading}><a href="${bookHref}">${escapeHtml(entry.book.short_title)}</a></${heading}>${description}</article></li>`;
};
const homeUpdates = bookUpdateEntries.slice(0, 3).map((entry) => renderBookUpdate(entry, { compact: true })).join("\n");
const homeHtml = fillTemplate(homeTemplate, {
  BOOK_COUNT: String(sourceItems.length),
  BOOK_COUNT_LABEL: { one: "Источник", few: "Источника", many: "Источников" }[
    new Intl.PluralRules("ru").select(sourceItems.length)
  ],
  PLACE_COUNT: String(places.length),
  CHURCH_COUNT: String(churches.length),
  LOCATED_COUNT: String(mapMarkerData.length),
  BOOK_UPDATES: homeUpdates,
  PLACE_SEARCH_DATA: JSON.stringify(homePlaceSearch).replaceAll("<", "\\u003c"),
  MAP_COUNT_DATA: JSON.stringify(homeMapCounts)
});
expectedFiles.set(homePath, homeHtml);
expectedFiles.set(path.join(root, "dist", "css", "book-updates.css"), bookUpdatesStyles);
expectedFiles.set(path.join(root, "dist", "css", "book-typography.css"), bookTypographyStyles);
expectedFiles.set(path.join(root, "dist", "updates", "index.html"), fillTemplate(updatesTemplate, {
  BOOK_UPDATES: bookUpdateEntries.map((entry) => renderBookUpdate(entry, { rootPrefix: "../" })).join("\n")
}));
expectedFiles.set(path.join(root, "dist", "sources", "index.html"), fillTemplate(sourcesTemplate, {
  BOOK_ITEMS: sourceListItems
}));

const pageTitleCounts = new Map();
for (const [filePath, html] of expectedFiles) {
  if (path.extname(filePath) !== ".html") continue;
  const title = /<title>([\s\S]*?)<\/title>/iu.exec(html)?.[1]?.trim();
  if (title) pageTitleCounts.set(title, (pageTitleCounts.get(title) ?? 0) + 1);
}
const pageSourceQualifier = (relativePath) => {
  const [directory, slug] = relativePath.split("/");
  const place = directory === "places" ? places.find((place) => place.id === slug) : null;
  const church = directory === "churches" ? churches.find((church) => church.id === slug) : null;
  const supplementaryChurchMention = church
    ? supplementaryChurchMentions.get(church.id)?.[0] : null;
  if (supplementaryChurchMention) {
    return {
      reference: supplementaryChurchMention.year,
      fragmentId: supplementaryChurchMention.source_anchor
    };
  }
  const fragmentId = place ? mentions.find((mention) => mention.place_id === place.id)?.fragment_id
    : church ? churchSourcesByChurchId.get(church.id)?.[0]?.fragment_id : null;
  const fragment = fragmentsById.get(fragmentId);
  if (!fragment) throw new Error(`No source reference for duplicate page title: ${relativePath}`);
  const book = booksById.get(fragment.book_id);
  const source = bookDocuments.get(book.id);
  const headingIndex = source.indexOf(`id="${fragment.source_heading_id}"`);
  const precedingFolios = [...source.slice(0, Math.max(0, headingIndex)).matchAll(/\(л\.\s*([^<)]+)\)/gu)];
  const folio = fragment.folio ?? precedingFolios.at(-1)?.[1];
  return { reference: `${book.year}${folio ? `, л. ${folio}` : ""}`, fragmentId };
};
const qualifiedTitles = new Map();
const qualifiedTitleCounts = new Map();
for (const [filePath, html] of expectedFiles) {
  if (path.extname(filePath) !== ".html") continue;
  const title = /<title>([\s\S]*?)<\/title>/iu.exec(html)?.[1]?.trim();
  if (pageTitleCounts.get(title) <= 1 || !title) continue;
  const relativePath = path.relative(path.join(root, "dist"), filePath).split(path.sep).join("/");
  if (relativePath.startsWith("places/")) continue;
  const { reference, fragmentId } = pageSourceQualifier(relativePath);
  const qualified = title.replace(/ — Белозерье$/u, ` — ${escapeHtml(reference)} — Белозерье`);
  qualifiedTitles.set(filePath, { qualified, fragmentId });
  qualifiedTitleCounts.set(qualified, (qualifiedTitleCounts.get(qualified) ?? 0) + 1);
}
const publicPageUrls = [];
for (const [filePath, sourceHtml] of expectedFiles) {
  if (path.extname(filePath).toLocaleLowerCase() !== ".html") continue;
  let htmlWithoutDescriptions = sourceHtml
    .replace(/<meta\b(?=[^>]*\bname=["']description["'])[^>]*>/giu, "")
    .replace(/<meta\b(?=[^>]*\bproperty=["']og:description["'])[^>]*>/giu, "");
  if (path.basename(filePath) === "404.html") {
    expectedFiles.set(filePath, htmlWithoutDescriptions);
    continue;
  }
  const relativePath = path.relative(path.join(root, "dist"), filePath).split(path.sep).join("/");
  const pagePath = relativePath === "index.html" ? "/" : `/${relativePath.replace(/index\.html$/u, "")}`;
  const canonicalUrl = `${siteUrl}${pagePath}`;
  let title = sourceHtml.match(/<title>([\s\S]*?)<\/title>/iu)?.[1]?.trim();
  if (!title) throw new Error(`Для SEO-разметки не хватает title: ${relativePath}`);
  if (relativePath.startsWith("places/")) {
    title = title.replace(/ — Белозерье$/u, "");
    htmlWithoutDescriptions = htmlWithoutDescriptions.replace(/<title>[\s\S]*?<\/title>/iu, `<title>${title}</title>`);
  } else if (qualifiedTitles.has(filePath)) {
    const { qualified, fragmentId } = qualifiedTitles.get(filePath);
    title = qualifiedTitleCounts.get(qualified) > 1
      ? qualified.replace(/ — Белозерье$/u, `, фрагмент ${fragmentId} — Белозерье`)
      : qualified;
    htmlWithoutDescriptions = htmlWithoutDescriptions.replace(/<title>[\s\S]*?<\/title>/iu, `<title>${title}</title>`);
  }
  const socialMeta = `<link rel="canonical" href="${canonicalUrl}">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="ru_RU">
  <meta property="og:site_name" content="Белозерье">
  <meta property="og:title" content="${title}">
  <meta property="og:url" content="${canonicalUrl}">
  <meta name="twitter:card" content="summary">`;
  expectedFiles.set(filePath, htmlWithoutDescriptions.replace(/<\/head>/iu, `  ${socialMeta}\n</head>`));
  publicPageUrls.push(canonicalUrl);
}

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${publicPageUrls.map((url) => `  <url><loc>${url}</loc></url>`).join("\n")}
</urlset>
`;
expectedFiles.set(path.join(root, "dist", "sitemap.xml"), sitemap);
expectedFiles.set(path.join(root, "dist", "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`);


for (const [filePath, html] of expectedFiles) {
  if (path.extname(filePath) !== ".html") continue;
  const relativePath = path.relative(path.join(root, "dist"), filePath).replaceAll("\\", "/");
  const rootPrefix = relativePath === "404.html" ? "/" : "../".repeat(relativePath.split("/").length - 1) || "./";
  const header = fillTemplate(siteHeaderTemplate, {
    ROOT_PREFIX: rootPrefix,
    SOURCES_CURRENT: relativePath === "sources/index.html" ? ' aria-current="page"' : "",
    MAP_CURRENT: relativePath === "map/index.html" ? ' aria-current="page"' : ""
  }).trimEnd();
  const withHeader = /<header\b/iu.test(html)
    ? html.replace(/<header\b[^>]*>[\s\S]*?<\/header>/iu, header)
    : html.replace(/<body\b[^>]*>/iu, (body) => `${body}\n${header}`);
  const withoutHeaderStyles = withHeader.replace(/<style id="global-site-header-styles">[\s\S]*?<\/style>\s*/giu, "")
    .replace(/[ \t]+(?=\r?$)/gmu, "");
  expectedFiles.set(filePath, withoutHeaderStyles.replace(/<\/head>/iu, `<style id="global-site-header-styles">${siteHeaderStyles}</style>\n</head>`));
}

let changed = 0;
for (const [filePath, expected] of expectedFiles) {
  let current = null;
  try {
    await access(filePath);
    current = await readFile(filePath, "utf8");
  } catch {}
  if (current === expected) continue;
  changed += 1;
  if (!checkOnly) {
    await mkdir(path.dirname(filePath), { recursive: true });
    await writeFile(filePath, expected, "utf8");
  }
}

if (checkOnly && changed > 0) {
  throw new Error(`Сгенерированные файлы устарели: ${changed}. Запустите npm run build.`);
}

console.log(checkOnly ? "Данные и сгенерированные страницы согласованы." : `Сайт собран. Обновлено файлов: ${changed}.`);
