export const up = (db) => {
  const bookId = "0005";
  const oldText = '<span class="primary-heading-tail" data-astro-cid-zcak6nys>старые пустоты,</span></h1>';
  const newText = '<span class="primary-heading-tail" data-astro-cid-zcak6nys>старые пустоты</span></h1>';
  const row = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  if (!row || !row.html.includes(oldText)) {
    throw new Error("The vacant-lands heading with its trailing comma was not found in book 0005.");
  }
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?")
    .run(row.html.replace(oldText, newText), bookId);
};
