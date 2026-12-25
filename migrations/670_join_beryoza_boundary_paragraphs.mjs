export function up(db) {
  const bookId = "0005";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  const boundary = /Ю<\/p><\/section>\s*<p class="summary-paragraph"[^>]*>(Березовым ручьем[\s\S]*?<\/p>)\s*<\/section>/u;
  const matches = [...html.matchAll(new RegExp(boundary.source, "gu"))];
  if (matches.length !== 1) throw new Error(`Expected one split boundary description, found ${matches.length}.`);

  const updated = html.replace(boundary, " $1</section></section>");
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?").run(updated, bookId);
}
