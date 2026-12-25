export function up(db) {
  const bookId = "0005";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  const before = '</strong>. Да три места дворовых <strong class="person-name" data-astro-cid-zcak6nys>Тимошьки';
  const after = before.replace(" Да три места", '</p>\n<p class="courtyard" data-astro-cid-zcak6nys>Да три места');
  if (html.split(before).length !== 2) throw new Error("Expected one Mikitinskaya courtyard list.");
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?")
    .run(html.replace(before, after), bookId);
}
