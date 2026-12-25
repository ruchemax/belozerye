export function up(db) {
  const bookId = "0005";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  const before = 'пустошьми.</p>\n<p data-astro-cid-zcak6nys>Пашьни перелогом и лесом поросло четыре четверти. Сена по ручью по Казилмеру';
  const after = before.replace('</p>\n<p data-astro-cid-zcak6nys>', " ");
  if (html.split(before).length !== 2) throw new Error("Expected one passage about the Chyud church lands on the Kazilmer stream.");
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?")
    .run(html.replace(before, after), bookId);
}
