export function up(db) {
  const bookId = "0003";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  const original = 'href="../../places/00499/" target="_top">Село Богословское</a>. А в селе';
  if (html.split(original).length !== 2) throw new Error("Expected one opening sentence at Bogoslovskoye.");
  const updated = html.replace(original, original.replace("</a>. А в селе", "</a>, а в селе"));
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?").run(updated, bookId);
}
