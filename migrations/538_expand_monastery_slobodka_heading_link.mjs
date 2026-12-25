export const up = (db) => {
  const bookId = "0005";
  const oldMarkup = '<span class="text-[#9a3412]" data-astro-cid-zcak6nys>Да за монастырем </span><span class="place-title" id="slobodka-place-title" data-astro-cid-zcak6nys>слоботка</span>';
  const newMarkup = '<span class="text-[#9a3412]" data-astro-cid-zcak6nys>Да </span><span class="text-[#9a3412]" id="slobodka-place-title" data-astro-cid-zcak6nys>за монастырем <span class="place-title" data-astro-cid-zcak6nys>слоботка</span></span>';
  const row = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  if (!row || !row.html.includes(oldMarkup)) {
    throw new Error("The monastery slobodka heading was not found in book 0005.");
  }
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?")
    .run(row.html.replace(oldMarkup, newMarkup), bookId);
};
