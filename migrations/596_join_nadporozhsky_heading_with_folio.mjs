export function up(db) {
  const bookId = "0005";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  const heading = /(<section id="0005-0202"[^>]*>\s*)<p class="record-prose">(<span class="page-mark"[^>]*>\(л\. 456об\.\)<\/span>)<\/p>\s*(<section id="0005-0386"[^>]*><h1 id="0005-0202-heading"[^>]*>)/u;
  if (!heading.test(html)) throw new Error("The Nadporozhsky estate heading and its folio marker were not found.");

  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?")
    .run(html.replace(heading, "$1$3$2 "), bookId);
}
