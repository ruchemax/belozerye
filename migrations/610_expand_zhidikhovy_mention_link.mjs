export function up(db) {
  const bookId = "0005";
  const mentionId = "0005-0329-0002";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  const { fragment_id: fragmentId } = db.prepare("SELECT fragment_id FROM mentions WHERE id = ?").get(mentionId);
  const link = new RegExp(`деревни (<a id="${fragmentId}"[^>]*>)Жидиховы</a>`, "gu");
  const sourceName = "деревни Жидиховы";
  if ([...html.matchAll(link)].length !== 1) throw new Error("Expected one inline reference to Zhidikhovy.");

  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?")
    .run(html.replace(link, `$1${sourceName}</a>`), bookId);
  db.prepare("UPDATE mentions SET source_name = ? WHERE id = ?").run(sourceName, mentionId);
}
