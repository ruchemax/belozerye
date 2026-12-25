export function up(db) {
  const bookId = "0005";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  const before = 'приходных людей. На погосте ж во дворе поп <strong class="person-name" data-astro-cid-zcak6nys>Михайло <span class="surname" data-astro-cid-zcak6nys>Степанов';
  const after = before.replace(". На погосте", '.</p>\n<p class="courtyard" data-astro-cid-zcak6nys>На погосте');
  if (html.split(before).length !== 2) throw new Error("Expected one Chyud priest courtyard entry.");
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?")
    .run(html.replace(before, after), bookId);
}
