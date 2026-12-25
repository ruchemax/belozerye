export function up(db) {
  const bookId = "0005";
  const entry = /(<a href="#0005-0203-heading" class="contents-link"[^>]*>)(Монастырь Воронина пустыня<\/a>)/gu;
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  if ([...html.matchAll(entry)].length !== 1) throw new Error("Expected one Voronina Monastery contents entry.");
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?")
    .run(html.replace(entry, "$1№ 240 $2"), bookId);
}
