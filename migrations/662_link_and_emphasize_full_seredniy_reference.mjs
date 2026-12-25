export function up(db) {
  const bookId = "0005";
  const oldReference = '<a class="place-mention place-name" href="../../places/00408/" target="_top">починку <a class="place-mention place-name" href="../../places/00408/" target="_top">Середнему</a></a>, Ротлино [Рослино] тож';
  const newReference = '<a class="place-mention place-name" href="../../places/00408/" target="_top"><strong>починку Середнему, Ротлино [Рослино] тож</strong></a>';
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  if (html.split(oldReference).length !== 2) throw new Error("Expected one incomplete nested reference to Середнему and Рослино.");
  db.prepare("UPDATE book_documents SET html = replace(html, ?, ?) WHERE book_id = ?")
    .run(oldReference, newReference, bookId);
}
