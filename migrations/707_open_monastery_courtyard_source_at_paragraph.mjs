export function up(db) {
  const bookId = "0005";
  const fragmentId = "0005-0417";
  const paragraphId = `${fragmentId}-paragraph`;
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  const paragraph = /<p class="record-prose">(?=Да монастырская пожня за рекою за Шексною под Луковцов)/gu;
  if ([...html.matchAll(paragraph)].length !== 1) throw new Error("Expected one monastery courtyard paragraph.");
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?")
    .run(html.replace(paragraph, `<p id="${paragraphId}" class="record-prose">`), bookId);

  const updated = db.prepare(`
    UPDATE fragments
    SET raw_json = json_set(raw_json, '$.source_context_paragraph_id', ?)
    WHERE id = ? AND book_id = ?
  `).run(paragraphId, fragmentId, bookId);
  if (updated.changes !== 1) throw new Error("Expected one monastery courtyard fragment.");
}
