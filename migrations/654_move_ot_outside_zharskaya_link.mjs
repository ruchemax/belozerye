export function up(db) {
  const bookId = "0005";
  const mentionId = "0005-0419-0001";
  const oldLink = '<a id="0005-0419" class="place-mention place-name" href="../../places/00497/" target="_top">от Жарской деревни</a> поле';
  const newLink = 'от <a id="0005-0419" class="place-mention place-name" href="../../places/00497/" target="_top">Жарской деревни</a> поле';
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  if (html.split(oldLink).length !== 2) throw new Error("Expected one linked reference to Жарской деревни.");
  if (!db.prepare("SELECT 1 FROM mentions WHERE id = ? AND place_id = ? AND source_name = ?")
    .get(mentionId, "00497", "от Жарской деревни")) {
    throw new Error("The Жарской деревни mention was not found.");
  }

  db.prepare("UPDATE book_documents SET html = replace(html, ?, ?) WHERE book_id = ?")
    .run(oldLink, newLink, bookId);
  db.prepare("UPDATE mentions SET source_name = ? WHERE id = ?")
    .run("Жарской деревни", mentionId);
}
