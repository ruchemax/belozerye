export function up(db) {
  const bookId = "0005";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  const before = 'а в ней крестьян. <strong class="person-name" data-astro-cid-zcak6nys>Гришка <span class="surname" data-astro-cid-zcak6nys>Онофреев';
  const after = before.replace("крестьян. ", 'крестьян.</p>\n<p class="courtyard" data-astro-cid-zcak6nys>');
  if (html.split(before).length !== 2) throw new Error("Expected one Grishka Onofreyev entry.");
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?")
    .run(html.replace(before, after), bookId);
}
