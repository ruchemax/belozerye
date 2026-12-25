export function up(db) {
  const bookId = "0005";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  const label = /(<h3 id="0005-0202-place-019"[^>]*><span id="0005-0400-title"[^>]*>[^<]*<\/span><span class=")text-\[#9a3412\]("[^>]*>, пустая<\/span>)/u;
  if (!label.test(html)) throw new Error("The empty label in the Volkova heading was not found.");

  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?")
    .run(html.replace(label, "$1plain-heading-text$2"), bookId);
}
