export function up(db) {
  const bookId = "0005";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  const sentence = 'Посекли литовские <span class="page-mark" data-astro-cid-zcak6nys>(л. 437об.)</span> люди во 123 [1614/15] году.';
  const paragraph = '<p data-astro-cid-zcak6nys>';
  const land = "Пашьни перелогом середьние земли десять четвертей";
  const before = `</p>\n${paragraph}${sentence} ${land}`;
  const after = ` ${sentence}</p>\n${paragraph}${land}`;
  if (html.split(before).length !== 2) throw new Error("Expected one Mikitinskaya paragraph boundary.");
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?")
    .run(html.replace(before, after), bookId);
}
