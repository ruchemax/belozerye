export function up(db) {
  const bookId = "0005";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId) ?? {};
  if (!html) throw new Error("Book 0005 was not found.");

  const oldHeading = '<span class="text-[#9a3412]" data-astro-cid-zcak6nys>\u0414\u0430 </span><span class="text-[#9a3412]" id="slobodka-place-title" data-astro-cid-zcak6nys>\u0437\u0430 \u043c\u043e\u043d\u0430\u0441\u0442\u044b\u0440\u0435\u043c ';
  const newHeading = '<span class="text-[#9a3412]" id="slobodka-place-title" data-astro-cid-zcak6nys>\u0414\u0430 \u0437\u0430 \u043c\u043e\u043d\u0430\u0441\u0442\u044b\u0440\u0435\u043c ';
  if (html.split(oldHeading).length !== 2) throw new Error("Expected exactly one Slobodka heading with the incomplete link.");

  const oldContents = '<div class="contents-entry contents-level-3" data-contents-entry data-contents-level="3" data-contents-key="0005-0201-place-002" data-astro-cid-zcak6nys><a href="#0005-0201-place-002" class="contents-link" data-astro-cid-zcak6nys>\u0441\u043b\u043e\u0431\u043e\u0442\u043a\u0430</a></div>';
  const newContents = '<div class="contents-entry contents-level-3" data-contents-entry data-contents-level="3" data-contents-key="0005-0201-place-002" data-astro-cid-zcak6nys><a href="#0005-0201-place-002" class="contents-link" data-astro-cid-zcak6nys>\u0414\u0430 \u0437\u0430 \u043c\u043e\u043d\u0430\u0441\u0442\u044b\u0440\u0435\u043c \u0441\u043b\u043e\u0431\u043e\u0442\u043a\u0430</a></div>';
  if (html.split(oldContents).length !== 2) throw new Error("Expected exactly one short Slobodka contents label.");

  const updatedHtml = html.replace(oldHeading, newHeading).replace(oldContents, newContents);
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?").run(updatedHtml, bookId);
}
