export function up(db) {
  const bookId = "0005";
  const oldReference = 'починку к <a id="0005-0332" class="place-mention place-name" href="../../places/00409/" target="_top">Подсосенному</a>';
  const newReference = '<a id="0005-0332" class="place-mention place-name" href="../../places/00409/" target="_top"><strong>починку к Подсосенному</strong></a>';
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  if (html.split(oldReference).length !== 2) throw new Error("Expected one incomplete reference to Подсосенному.");
  db.prepare("UPDATE book_documents SET html = replace(html, ?, ?) WHERE book_id = ?")
    .run(oldReference, newReference, bookId);
}
