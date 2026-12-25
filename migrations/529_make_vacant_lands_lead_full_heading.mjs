export const up = (db) => {
  const bookId = "0005";
  const oldMarkup = '<h1 id="vacant-lands" class="primary-section-heading" data-astro-cid-zcak6nys><span class="primary-heading-lead" data-astro-cid-zcak6nys><span class="page-mark" data-astro-cid-zcak6nys>(л. 364)</span> А под ней написано: в той волости, </span>тое ж Чюровские волости, в порозжих землях старые пустоты,</h1>';
  const newMarkup = '<h1 id="vacant-lands" class="primary-section-heading" data-astro-cid-zcak6nys><span class="page-mark" data-astro-cid-zcak6nys>(л. 364)</span> А под ней написано: в той волости, тое ж Чюровские волости, в порозжих землях старые пустоты,</h1>';
  const row = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  if (!row || !row.html.includes(oldMarkup)) {
    throw new Error("The vacant-lands heading with its introductory phrase was not found in book 0005.");
  }
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?")
    .run(row.html.replace(oldMarkup, newMarkup), bookId);
};
