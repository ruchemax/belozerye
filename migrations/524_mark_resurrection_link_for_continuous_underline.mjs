export const up = (db) => {
  const bookId = "0005";
  const oldMarkup = '<a class="church-fragment-link" href="../../churches/011/"><span class="church-name-highlight">храм</span> <span class="page-mark" data-astro-cid-zcak6nys>(л. 431об.)</span> <span class="church-name-highlight">был настоящей Воскресения Господа Бога и Спаса нашего Исуса Христа</span></a>';
  const newMarkup = oldMarkup.replace('class="church-fragment-link"', 'class="church-fragment-link continuous-church-link"');
  const row = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  if (!row || !row.html.includes(oldMarkup)) {
    throw new Error("The Resurrection church link was not found in book 0005.");
  }
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?")
    .run(row.html.replace(oldMarkup, newMarkup), bookId);
};
