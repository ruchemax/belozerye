export function up(db) {
  const bookId = "0005";
  const original = '<a class="place-mention place-name" href="../../places/00408/" target="_top">починку к Сероднему</a>';
  const corrected = original.replace("Сероднему", "Сероднему [Середнему]");
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  if (html.split(original).length !== 2) throw new Error("Expected one Serodnemu reference.");
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?")
    .run(html.replace(original, corrected), bookId);
}
