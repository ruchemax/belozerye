export function up(db) {
  const bookId = "0005";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  const passage = /(все церковное строенья мирское\.)<\/p>\s*<p class="village-intro" data-astro-cid-zcak6nys>(На церковной земле\.)<\/p>/u;
  if (!passage.test(html)) throw new Error("The Fedosyevo church land passage was not found.");
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?")
    .run(html.replace(passage, "$1 $2</p>"), bookId);
}
