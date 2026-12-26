export function up(db) {
  const bookId = "0003";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId) ?? {};
  const opening = /(<h1 id="sheksna-fisheries-1585" class="primary-section-heading">)(<span class="page-mark">\(л\. 1505\)<\/span>) ([^<]+<\/h1>\s*<p class="record-prose">)(Сей список ис Помесново приказу)/gu;
  if (!html || [...html.matchAll(opening)].length !== 1) {
    throw new Error("Expected one opening folio mark in book 0003.");
  }
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?")
    .run(html.replace(opening, "$1$3$2 $4"), bookId);
}
