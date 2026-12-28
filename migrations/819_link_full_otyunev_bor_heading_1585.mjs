export function up(db) {
  const bookId = "0003";
  const fragmentId = "0003-0079";
  const title = "Пустошь Отюнев Бор церковная";
  const fullTitle = `${title}, богословская`;
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  const scope = 'data-astro-cid-zcak6nys=""';
  const contents = `href="#${fragmentId}-heading" ${scope}>${title}</a>`;
  const original = `href="../../places/00517/" ${scope}>${title}</a><span class="heading-comma" ${scope}>,</span></h3><p class="record-prose" ${scope}>богословская. `;
  const replacement = `href="../../places/00517/" ${scope}>${fullTitle}</a><span class="heading-comma" ${scope}>.</span></h3><p class="record-prose" ${scope}>`;
  if ([contents, original].some((part) => html.split(part).length !== 2)) {
    throw new Error("Expected one Otyunev Bor heading and contents entry.");
  }
  const fragment = db.prepare(`
    UPDATE fragments SET raw_json = json_set(raw_json, '$.source_punctuation_override', '.')
    WHERE id = ? AND book_id = ?
  `).run(fragmentId, bookId);
  const mention = db.prepare("UPDATE mentions SET source_name = ? WHERE fragment_id = ? AND place_id = '00517'")
    .run(fullTitle, fragmentId);
  if (fragment.changes !== 1 || mention.changes !== 1) throw new Error("Expected one Otyunev Bor source record.");
  const updated = html.replace(original, replacement)
    .replace(contents, contents.replace(title, fullTitle));
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?").run(updated, bookId);
}
