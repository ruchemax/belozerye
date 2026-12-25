export function up(db) {
  const bookId = "0005";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  const before = "питаютца от церкви Божии. К погосту ж церковные пашьни";
  const after = before.replace(" К погосту", '</p>\n<p data-astro-cid-zcak6nys>К погосту');
  if (html.split(before).length !== 2) throw new Error("Expected one passage about the Chyud church lands.");
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?")
    .run(html.replace(before, after), bookId);
}
