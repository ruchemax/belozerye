export function up(db) {
  const bookId = "0005";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  const before = 'Дмитриев</span></strong>. Да в той же деревне поп <strong class="person-name" data-astro-cid-zcak6nys>Спиридон</strong>.';
  const after = before.replace(". Да в той же", '.</p>\n<p class="courtyard" data-astro-cid-zcak6nys>Да в той же');
  if (html.split(before).length !== 2) throw new Error("Expected one entry for the priest Spiridon.");

  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?")
    .run(html.replace(before, after), bookId);
}
