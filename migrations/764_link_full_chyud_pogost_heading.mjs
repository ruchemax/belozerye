export function up(db) {
  const bookId = "0005";
  const oldHeading = '<h3 id="0005-0201-place-055" class="place-heading" data-astro-cid-zcak6nys><span class="text-[#9a3412]" data-astro-cid-zcak6nys>В Чюди ж в патриаржеской волости </span><span id="0005-0384-title" class="place-title" data-astro-cid-zcak6nys>погост на государеве земле</span><span class="heading-comma" data-astro-cid-zcak6nys>,</span></h3>';
  const newHeading = '<h3 id="0005-0201-place-055" class="place-heading" data-astro-cid-zcak6nys><span id="0005-0384-title" class="place-title" data-astro-cid-zcak6nys><a class="place-title-link" href="../../places/00461/" data-astro-cid-zcak6nys>В Чюди ж в патриаржеской волости погост на государеве земле</a></span><span class="heading-comma" data-astro-cid-zcak6nys>,</span></h3>';
  const row = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  if (!row) throw new Error("Book 0005 was not found.");
  if (row.html.split(oldHeading).length !== 2) throw new Error("Expected exactly one original Chyud pogost heading.");
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?").run(row.html.replace(oldHeading, newHeading), bookId);
}
