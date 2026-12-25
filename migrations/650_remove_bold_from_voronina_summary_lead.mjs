export function up(db) {
  const bookId = "0005";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  const emphasizedName = /<strong class="person-name"[^>]*>Всего <span class="surname"[^>]*>Воронина<\/span><\/strong>/u;
  const matches = [...html.matchAll(new RegExp(emphasizedName.source, "gu"))];
  if (matches.length !== 1) {
    throw new Error(`Expected one bold «Всего Воронина» phrase, found ${matches.length}.`);
  }

  const updated = html.replace(emphasizedName, "Всего Воронина");
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?").run(updated, bookId);
}
