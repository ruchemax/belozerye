export const up = (db) => {
  const bookId = "0005";
  const oldText = "В той же волости за помещики:";
  const newText = "В той же волости за помещики.";
  const row = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  if (!row || !row.html.includes(oldText)) {
    throw new Error("The landowners heading with its colon was not found in book 0005.");
  }
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?")
    .run(row.html.split(oldText).join(newText), bookId);
};
