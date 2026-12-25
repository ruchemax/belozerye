export function up(db) {
  const bookId = "0005";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  const boundary = /(пожня Деревьни, десять копен\.)<\/p>\s*<\/div><\/section>\s*<p class="record-prose">(<span class="page-mark"[^>]*>\(л\. 464\)<\/span>) (стороне Суды пожня Дыц\? Можец\?, сена десять копен\.)<\/p>/u;
  if (!boundary.test(html)) throw new Error("The meadow passage at the transition to folio 464 was not found.");

  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?")
    .run(html.replace(boundary, "$1 $2 &lt;...&gt; $3</p>\n</div></section>"), bookId);
}
