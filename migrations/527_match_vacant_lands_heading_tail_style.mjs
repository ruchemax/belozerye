export const up = (db) => {
  const bookId = "0005";
  const oldMarkup = '<span class="primary-heading-tail" data-astro-cid-zcak6nys>старые пустоты</span></h1>';
  const newMarkup = 'старые пустоты</h1>';
  const row = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  if (!row || !row.html.includes(oldMarkup)) {
    throw new Error("The vacant-lands heading tail was not found in book 0005.");
  }
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?")
    .run(row.html.replace(oldMarkup, newMarkup), bookId);
};
