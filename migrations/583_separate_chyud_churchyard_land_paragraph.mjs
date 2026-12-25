export function up(db) {
  const bookId = "0005";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  const before = "Порасковьица</strong>. Да кельи, а в них живущие питаютца от церкви Божии.";
  const after = before.replace(" Да кельи", '</p>\n<p data-astro-cid-zcak6nys>Да кельи');
  if (html.split(before).length !== 2) throw new Error("Expected one Chyud churchyard land paragraph.");
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?")
    .run(html.replace(before, after), bookId);
}
