export function up(db) {
  const bookId = "0005";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  const before = 'Ларина</span></strong>. Посекли литовские <span class="page-mark" data-astro-cid-zcak6nys>(л. 437об.)';
  const after = before.replace(" Посекли", '</p>\n<p data-astro-cid-zcak6nys>Посекли');
  if (html.split(before).length !== 2) throw new Error("Expected one Mikitinskaya land passage.");
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?")
    .run(html.replace(before, after), bookId);
}
