export function up(db) {
  const bookId = "0003";
  const original = "для спорных земель во 131-м году.";
  const updated = "для спорных земель во 131-м [1622/23] году.";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId) ?? {};
  if (html?.split(original).length !== 2) throw new Error("Expected one copy date in book 0003.");
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?")
    .run(html.replace(original, updated), bookId);
}
