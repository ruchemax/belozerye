export function up(db) {
  const bookId = "0005";
  const oldLink = '<a class="place-mention place-name" href="../../places/00408/" target="_top">починку Середнику</a>, Рослино тож';
  const newLink = '<a class="place-mention place-name" href="../../places/00408/" target="_top">починку Середнику, Рослино тож</a>';
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  if (html.split(oldLink).length !== 2) throw new Error("Expected one partial reference to the Roslino place card.");
  db.prepare("UPDATE book_documents SET html = replace(html, ?, ?) WHERE book_id = ?")
    .run(oldLink, newLink, bookId);
}
