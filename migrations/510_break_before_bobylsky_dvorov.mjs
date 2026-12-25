export function up(db) {
  const bookId = "0005";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  const before = ' Да бобыльских <span class="page-mark" data-astro-cid-zcak6nys>(л. 438)</span> дворов.';
  const after = '<br>Да бобыльских <span class="page-mark" data-astro-cid-zcak6nys>(л. 438)</span> дворов.';
  if (html.split(before).length !== 2) throw new Error("Expected one бобыльских дворов passage on folio 438");
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?").run(html.replace(before, after), bookId);
}
