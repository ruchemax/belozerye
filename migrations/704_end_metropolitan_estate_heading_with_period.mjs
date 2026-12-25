export function up(db) {
  const bookId = "0005";
  const heading = /(<h1 id="0005-0202-heading" class=")heading-with-prose (primary-section-heading"[^>]*>[\s\S]*?в Череповце),<\/h1>\s*(<h3 id="0005-0202-place-001"[^>]*><span id="0005-0386-title"[^>]*>)село/u;
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  if (!heading.test(html)) throw new Error("The metropolitan estate heading was not found.");
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?")
    .run(html.replace(heading, "$1$2.</h1>\n$3Село"), bookId);
}
