export function up(db) {
  const bookId = "0003";
  const oldTitle = "[Езы на Шексне и перевоз у Череповского яму]";
  const newTitle = "[Езы на нижней Шексне и перевоз у Череповского яма]";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId) ?? {};
  if (html?.split(oldTitle).length !== 3) throw new Error("Expected the old title in the text and contents of book 0003.");
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?")
    .run(html.replaceAll(oldTitle, newTitle), bookId);
}
