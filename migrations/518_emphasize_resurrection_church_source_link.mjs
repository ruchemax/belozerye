export const up = (db) => {
  const bookId = "0005";
  const href = "../../churches/011/";
  const label = "Воскресения Господа Бога и Спаса нашего Исуса Христа";
  const before = `<a class="church-fragment-link" href="${href}">${label}</a>`;
  const after = `<a class="church-fragment-link" href="${href}"><strong><em>${label}</em></strong></a>`;
  const row = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  if (!row || !row.html.includes(before)) {
    throw new Error("The Resurrection church link was not found in book 0005.");
  }
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?")
    .run(row.html.replace(before, after), bookId);
};
