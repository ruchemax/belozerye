export function up(db) {
  const bookId = "0003";
  const name = "Долгие Слободки";
  const original = `<span class="place-mention">${name}</span>`;
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  if (html.split(original).length !== 2) throw new Error("Expected one highlighted Dolgie Slobodki reference.");
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?").run(html.replace(original, name), bookId);
}
