export function up(db) {
  const bookId = "0005";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  const before = '</strong>. Да три двора пустых: <strong class="person-name" data-astro-cid-zcak6nys>Меншичка';
  const after = before.replace(" Да три двора", "<br>Да три двора");
  if (html.split(before).length !== 2) throw new Error("Expected one Fedosyevo empty courtyards passage.");
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?")
    .run(html.replace(before, after), bookId);
}
