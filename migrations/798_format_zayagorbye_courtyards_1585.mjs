export function up(db) {
  const bookId = "0003";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  const start = html.indexOf('<h1 id="zayagorbye-1585"');
  const end = html.indexOf('<div class="primary-heading-prose-flow"><h1', start);
  if (start < 0 || end < 0) throw new Error("Could not locate the Zayagorbye transcription.");
  const section = html.slice(start, end);

  const yardAbbreviation = /(?<!\p{L})в\. /gu;
  const yardSeparator = /[:,.] ((?:<span class="page-mark">[^<]+<\/span> )?)в\. /gu;
  const paragraph = /(<p\b[^>]*\bclass="record-prose"[^>]*>)([\s\S]*?)(<\/p>)/gu;
  const line = "<br>\n";
  const formatted = section.replace(paragraph, (original, open, body, close) => {
    if (![...body.matchAll(yardAbbreviation)].length) return original;
    const text = body
      .replace(/; а (крестьянских|непашенных)/gu, `.${line}А $1`)
      .replace(/, двор (.+?), (?=в\. )/u, `.${line}Двор $1. `)
      .replace(" да беспашенной в. ", `.${line}Во дворе беспашенной `)
      .replace(" да 2 двора пусты.", `.${line}Да 2 двора пусты.`)
      .replace(yardSeparator, `.${line}$1Во дворе `)
      .replace(/^в\. /u, "Во дворе ")
      .replace(/\. (?=Пашни )/u, `.${line}`);
    return open + text + close;
  });

  const bykova = /(<h3\b[^>]*\bid="([^"]+)"[^>]*>\s*<a\b[^>]*>Дер\. Быкова на ручью на Быкове<\/a><span class="heading-comma"[^>]*>):(<\/span><\/h3>)/gu;
  const matches = [...formatted.matchAll(bykova)];
  const originalCount = [...section.matchAll(yardAbbreviation)].length;
  if (!originalCount || [...formatted.matchAll(yardAbbreviation)].length
    || [...formatted.matchAll(/Во дворе /gu)].length !== originalCount || matches.length !== 1) {
    throw new Error("Some Zayagorbye courtyard lines or their punctuation could not be formatted.");
  }
  const updated = html.slice(0, start) + formatted.replace(bykova, "$1.$3") + html.slice(end);
  const fragment = db.prepare(`
    UPDATE fragments
    SET raw_json = json_set(raw_json, '$.source_punctuation_override', '.')
    WHERE book_id = ? AND source_heading_id = ?
  `).run(bookId, matches[0][2]);
  if (fragment.changes !== 1) throw new Error("Could not update the Bykova fragment punctuation.");

  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?").run(updated, bookId);
}
