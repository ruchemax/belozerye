export function up(db) {
  const bookId = "0005";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  const before = "студеной кретцкии.";
  if (html.split(before).length !== 2) throw new Error("Expected one Fedosyevo church construction description.");
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?")
    .run(html.replace(before, "студеной кретцкии [клетцки]."), bookId);
}
