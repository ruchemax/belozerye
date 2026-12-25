export function up(db) {
  const bookId = "0005";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  const paragraph = /<p class="summary-paragraph"([^>]*)>К манастырю ж по государевым/u;
  const matches = [...html.matchAll(new RegExp(paragraph.source, "gu"))];
  if (matches.length !== 1) {
    throw new Error(`Expected one paragraph after the Voronina monastery summary, found ${matches.length}.`);
  }

  const updated = html.replace(paragraph, '<p class="summary-paragraph summary-section-start"$1>К манастырю ж по государевым');
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?").run(updated, bookId);
}
