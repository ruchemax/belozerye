export function up(db) {
  const bookId = "0005";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  const before = "мирское и митрополита ростовскаго. Да в селе ж двор митрополита ростовскаго, а живет в нем";
  const after = before.replace(". Да в селе", '.</p>\n<p class="courtyard" data-astro-cid-zcak6nys>Да в селе');
  if (html.split(before).length !== 2) throw new Error("Expected one Rostov metropolitan courtyard entry.");

  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?")
    .run(html.replace(before, after), bookId);
}
