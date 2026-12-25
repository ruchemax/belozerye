export function up(db) {
  const bookId = "0005";
  const mentionId = "0005-0419-0001";
  const oldText = 'от езовых деревень <a id="0005-0419" class="place-mention place-name" href="../../places/00497/" target="_top">Южарской деревни</a> поле';
  const newText = '<a id="0005-0419" class="place-mention place-name" href="../../places/00497/" target="_top">от Жарской деревни</a> поле';
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  if (html.split(oldText).length !== 2) throw new Error("Expected one reference to Южарской деревни in the monastery boundary text.");
  if (!db.prepare("SELECT 1 FROM mentions WHERE id = ? AND place_id = ? AND source_name = ?")
    .get(mentionId, "00497", "Южарской деревни")) {
    throw new Error("The monastery boundary reference is not attached to the expected place card.");
  }

  db.prepare("UPDATE book_documents SET html = replace(html, ?, ?) WHERE book_id = ?")
    .run(oldText, newText, bookId);
  db.prepare("UPDATE mentions SET source_name = ? WHERE id = ?")
    .run("от Жарской деревни", mentionId);
}
