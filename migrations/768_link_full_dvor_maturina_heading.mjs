export function up(db) {
  const bookId = "0005";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId) ?? {};
  if (!html) throw new Error("Book 0005 was not found.");

  const prefix = "\u0422\u043e\u0433\u043e \u0436 \u0441\u0435\u043b\u0430 \u0424\u0435\u0434\u043e\u0441\u044c\u0435\u0432\u0430 ";
  const placeName = "\u0434\u0435\u0440\u0435\u0432\u043d\u044f \u0414\u0432\u043e\u0440 \u041c\u0430\u0442\u0443\u0440\u0438\u043d\u0430";
  const oldHeading = `<span class="text-[#9a3412]" data-astro-cid-zcak6nys>${prefix}</span><span id="0005-0341-title" class="place-title" data-astro-cid-zcak6nys>${placeName}`;
  const newHeading = `<span id="0005-0341-title" class="place-title" data-astro-cid-zcak6nys>${prefix}${placeName}`;
  if (html.split(oldHeading).length !== 2) throw new Error("Expected exactly one incomplete Dvor Maturina heading.");

  const oldContents = '<div class="contents-entry contents-level-3" data-contents-entry data-contents-level="3" data-contents-key="0005-0201-place-004" data-astro-cid-zcak6nys><a href="#0005-0201-place-004" class="contents-link" data-astro-cid-zcak6nys>\u0434\u0435\u0440\u0435\u0432\u043d\u044f \u0414\u0432\u043e\u0440 \u041c\u0430\u0442\u0443\u0440\u0438\u043d\u0430</a></div>';
  const newContents = `<div class="contents-entry contents-level-3" data-contents-entry data-contents-level="3" data-contents-key="0005-0201-place-004" data-astro-cid-zcak6nys><a href="#0005-0201-place-004" class="contents-link" data-astro-cid-zcak6nys>${prefix}${placeName}</a></div>`;
  if (html.split(oldContents).length !== 2) throw new Error("Expected exactly one short Dvor Maturina contents label.");

  const updatedHtml = html.replace(oldHeading, newHeading).replace(oldContents, newContents);
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?").run(updatedHtml, bookId);
}
