export function up(db) {
  const bookId = "0003";
  const note = '<p class="record-prose">[Далее текст на сайте продолжается с л. 1544.]</p>\n';
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId) ?? {};
  if (html?.split(note).length !== 2) throw new Error("Expected one continuation note in book 0003.");
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?")
    .run(html.replace(note, ""), bookId);
}
