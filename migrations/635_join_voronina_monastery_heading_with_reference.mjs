export function up(db) {
  const bookId = "0005";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  const reference = /<p class="record-prose">(<span class="page-mark"[^>]*>\(л\. 659об\.\)<\/span>)<\/p>\s*<p class="record-source-note">(<span class="source-record-number"[^>]*>№ 240<\/span>)<\/p>\s*(<h1 id="0005-0203-heading"[^>]*>)/u;
  if (!reference.test(html)) throw new Error("The Voronina Monastery heading and its reference were not found.");

  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?")
    .run(html.replace(reference, "$3$1 $2 "), bookId);
  db.prepare(`
    UPDATE fragments SET raw_json = json_set(raw_json, '$.source_name_override', 'Монастырь Воронина пустыня')
    WHERE id = '0005-0203' AND book_id = ?
  `).run(bookId);
}
