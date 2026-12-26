export function up(db) {
  const bookId = "0003";
  const original = 'Логинова</strong> 93-го году, и езы митрополичи';
  const updated = 'Логинова</strong> 93-го [1584/85] году, и езы митрополичи';
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId) ?? {};
  if (html?.split(original).length !== 2) throw new Error("Expected one opening date in book 0003.");
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?")
    .run(html.replace(original, updated), bookId);
}
