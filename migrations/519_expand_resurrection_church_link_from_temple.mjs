export const up = (db) => {
  const bookId = "0005";
  const oldMarkup = '<p class="inline-continuation" data-astro-cid-zcak6nys>а в нем храм <span class="page-mark" data-astro-cid-zcak6nys>(л. 431об.)</span> был настоящей <span class="church-name-highlight"><a class="church-fragment-link" href="../../churches/011/"><strong><em>Воскресения Господа Бога и Спаса нашего Исуса Христа</em></strong></a></span>';
  const newMarkup = '<p class="inline-continuation" data-astro-cid-zcak6nys>а в нем <a class="church-fragment-link" href="../../churches/011/">храм <span class="page-mark" data-astro-cid-zcak6nys>(л. 431об.)</span> был настоящей <strong><em>Воскресения Господа Бога и Спаса нашего Исуса Христа</em></strong></a>';
  const row = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  if (!row || !row.html.includes(oldMarkup)) {
    throw new Error("The existing Resurrection church link was not found in book 0005.");
  }
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?")
    .run(row.html.replace(oldMarkup, newMarkup), bookId);
};
