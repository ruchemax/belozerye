export function up(db) {
  const bookId = "0005";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  const before = 'Ариница</strong>. <span id="0005-0403" class="page-mark"';
  const after = before.replace(". <span", '.</p>\n<p class="village-intro" data-astro-cid-zcak6nys><span');
  if (html.split(before).length !== 2) throw new Error("Expected one introduction to the Shugobotskoe courtyards.");

  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?")
    .run(html.replace(before, after), bookId);
}
