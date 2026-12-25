export function up(db) {
  const bookId = "0005";
  const oldLink = 'к починку к <a class="place-mention place-name" href="../../places/00408/" target="_top">Сероднему</a>';
  const newLink = 'к <a class="place-mention place-name" href="../../places/00408/" target="_top">починку к Сероднему</a>';
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  if (html.split(oldLink).length !== 2) throw new Error("Expected one incomplete reference to Сероднему.");
  db.prepare("UPDATE book_documents SET html = replace(html, ?, ?) WHERE book_id = ?")
    .run(oldLink, newLink, bookId);
}
