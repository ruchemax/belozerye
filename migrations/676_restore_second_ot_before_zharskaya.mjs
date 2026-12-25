export function up(db) {
  const bookId = "0005";
  const oldText = 'от езовых деревень <a id="0005-0419" class="place-mention place-name" href="../../places/00497/" target="_top">Жарской деревни</a> поле';
  const newText = 'от езовых деревень от <a id="0005-0419" class="place-mention place-name" href="../../places/00497/" target="_top">Жарской деревни</a> поле';
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  if (html.split(oldText).length !== 2) throw new Error("Expected one Жарская boundary reference without the second от.");
  db.prepare("UPDATE book_documents SET html = replace(html, ?, ?) WHERE book_id = ?")
    .run(oldText, newText, bookId);
}
