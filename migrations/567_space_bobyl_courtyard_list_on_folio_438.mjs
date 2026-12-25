export function up(db) {
  const bookId = "0005";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  const before = '<br>Да бобыльских <span class="page-mark" data-astro-cid-zcak6nys>(л. 438)</span> дворов.';
  const after = before.replace("<br>", '</p>\n<p class="village-intro" data-astro-cid-zcak6nys>');
  if (html.split(before).length !== 2) throw new Error("Expected one bobyl courtyard list on folio 438.");
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?")
    .run(html.replace(before, after), bookId);
}
