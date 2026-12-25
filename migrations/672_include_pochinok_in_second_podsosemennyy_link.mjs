export function up(db) {
  const bookId = "0005";
  const mentionId = "0005-0331-0002";
  const oldLink = 'к починку <a class="place-mention place-name" href="../../places/00409/" target="_top">Подсосенному</a>';
  const newLink = 'к <a class="place-mention place-name" href="../../places/00409/" target="_top">починку Подсосенному</a>';
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  if (html.split(oldLink).length !== 2) throw new Error("Expected one incomplete second reference to Подсосенному.");
  if (!db.prepare("SELECT 1 FROM mentions WHERE id = ? AND place_id = '00409' AND source_name = 'Подсосенному'")
    .get(mentionId)) {
    throw new Error("The second Подсосенный mention was not found.");
  }

  db.prepare("UPDATE book_documents SET html = replace(html, ?, ?) WHERE book_id = ?")
    .run(oldLink, newLink, bookId);
  db.prepare("UPDATE mentions SET source_name = 'починку Подсосенному' WHERE id = ?").run(mentionId);
}
