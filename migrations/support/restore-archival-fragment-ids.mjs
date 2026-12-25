export function restoreArchivalFragmentIds(html, bookId) {
  const records = [...html.matchAll(/<section class="record place-record" id="(\d{4}-\d{4})">/gu)];
  const oldIds = new Map(records.map((record, index) => [
    record[1], `${bookId}-fragment-${String(index + 1).padStart(3, "0")}`
  ]));
  const potkaId = /<div class="potka-source" id="(\d{4}-\d{4})">/u.exec(html)?.[1];
  if (potkaId) oldIds.set(potkaId, `${bookId}-fragment-potka`);
  return html
    .replace(/#\\30 (\d{3}-\d{4})\b/gu, (selector, suffix) => {
      const oldId = oldIds.get(`0${suffix}`);
      return oldId ? `#${oldId}` : selector;
    })
    .replace(/\b\d{4}-\d{4}\b/gu, (id) => oldIds.get(id) ?? id);
}
