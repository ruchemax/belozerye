export function up(db) {
  const bookId = "0005";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  const passage = /\. (На церковной земле в кельи пономарь <strong[^>]*>Трофимка<\/strong>), в (кельи просвирница <strong[^>]*>Ариница<\/strong>\.)/u;
  if (!passage.test(html)) throw new Error("The Shugobotskoe church courtyard passage was not found.");

  const updatedHtml = html.replace(passage, '.</p>\n<p class="courtyard" data-astro-cid-zcak6nys>$1.</p>\n<p class="courtyard" data-astro-cid-zcak6nys>В $2');
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?").run(updatedHtml, bookId);
}
