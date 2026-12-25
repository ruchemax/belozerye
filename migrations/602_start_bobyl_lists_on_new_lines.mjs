export function up(db) {
  const bookId = "0005";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  const before = "</strong>. Да бобылей.</p>";
  const after = '</strong>.</p>\n<p class="village-intro" data-astro-cid-zcak6nys>Да бобылей.</p>';
  if (html.split(before).length !== 4) throw new Error("Expected three inline introductions to bobyl lists.");

  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?")
    .run(html.replaceAll(before, after), bookId);
}
