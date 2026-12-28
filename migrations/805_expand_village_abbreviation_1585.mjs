export function up(db) {
  const bookId = "0003";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  const abbreviation = "Дер. ";
  const expanded = "Деревня ";
  const original = `>${abbreviation}`;
  const count = html.split(original).length - 1;
  const updated = db.prepare(`
    UPDATE mentions
    SET source_name = ? || substr(source_name, length(?) + 1)
    WHERE substr(source_name, 1, length(?)) = ?
      AND fragment_id IN (SELECT id FROM fragments WHERE book_id = ?)
  `).run(expanded, abbreviation, abbreviation, abbreviation, bookId);
  if (!updated.changes || count !== updated.changes * 2) {
    throw new Error("Expected an abbreviated heading and contents entry for every village reference.");
  }
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?")
    .run(html.replaceAll(original, `>${expanded}`), bookId);
}
