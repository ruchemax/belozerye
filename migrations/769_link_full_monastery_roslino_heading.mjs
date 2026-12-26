export function up(db) {
  const bookId = "0005";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId) ?? {};
  if (!html) throw new Error("Book 0005 was not found.");

  const prefix = "\u0414\u0430 \u043a \u043c\u043e\u043d\u0430\u0441\u0442\u044b\u0440\u044e ";
  const placeName = "\u0434\u0435\u0440\u0435\u0432\u043d\u044f \u0420\u043e\u0441\u043b\u0438\u043d\u043e, \u0421\u0435\u0440\u0435\u0432\u043d\u0438\u043a [\u0421\u0435\u0440\u0435\u0434\u043d\u0438\u043a] \u0442\u043e\u0436";
  const oldHeading = `<span class="text-[#9a3412]" data-astro-cid-zcak6nys>${prefix}</span><span id="0005-0331-title" class="place-title" data-astro-cid-zcak6nys>${placeName}`;
  const newHeading = `<span id="0005-0331-title" class="place-title" data-astro-cid-zcak6nys>${prefix}${placeName}`;
  if (html.split(oldHeading).length !== 2) throw new Error("Expected exactly one incomplete Roslino heading.");

  const oldContents = '<div class="contents-entry contents-level-3" data-contents-entry data-contents-level="3" data-contents-key="0005-0331-heading" data-astro-cid-zcak6nys><a href="#0005-0331-heading" class="contents-link" data-astro-cid-zcak6nys>\u0434\u0435\u0440\u0435\u0432\u043d\u044f \u0420\u043e\u0441\u043b\u0438\u043d\u043e, \u0421\u0435\u0440\u0435\u0432\u043d\u0438\u043a [\u0421\u0435\u0440\u0435\u0434\u043d\u0438\u043a] \u0442\u043e\u0436</a></div>';
  const newContents = `<div class="contents-entry contents-level-3" data-contents-entry data-contents-level="3" data-contents-key="0005-0331-heading" data-astro-cid-zcak6nys><a href="#0005-0331-heading" class="contents-link" data-astro-cid-zcak6nys>${prefix}${placeName}</a></div>`;
  if (html.split(oldContents).length !== 2) throw new Error("Expected exactly one short Roslino contents label.");

  const updatedHtml = html.replace(oldHeading, newHeading).replace(oldContents, newContents);
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?").run(updatedHtml, bookId);
}
