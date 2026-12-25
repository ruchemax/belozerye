export const up = (db) => {
  const fragmentId = "0005-0334";
  const bookId = "0005";
  const oldMarkup = '<a class="place-title-link" href="../../places/00411/" data-astro-cid-zcak6nys>слоботка</a>';
  const newMarkup = '<span class="place-title" id="slobodka-place-title" data-astro-cid-zcak6nys>слоботка</span>';
  const row = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  if (!row || !row.html.includes(oldMarkup)) {
    throw new Error("The monastery slobodka heading link was not found in book 0005.");
  }
  db.prepare("UPDATE fragments SET link_target_id = ? WHERE id = ?").run("slobodka-place-title", fragmentId);
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?")
    .run(row.html.replace(oldMarkup, newMarkup), bookId);
};
