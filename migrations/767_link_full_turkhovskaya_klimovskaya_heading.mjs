export function up(db) {
  const bookId = "0005";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId) ?? {};
  if (!html) throw new Error("Book 0005 was not found.");

  const prefix = "\u0414\u0430 \u0437\u0430 \u043d\u0438\u043c \u0436\u0435 \u0427\u0435\u0440\u0435\u043f\u043e\u0432\u0441\u043a\u0438\u0435 \u0436 \u0432\u043e\u043b\u043e\u0441\u0442\u0438 \u0432\u043e \u0422\u0443\u0440\u0445\u043e\u0432\u0441\u043a\u043e\u0439 \u043a\u0443\u043b\u0438\u0433\u0435 ";
  const placeName = "\u0434\u0435\u0440\u0435\u0432\u043d\u044f \u041a\u043b\u0438\u043c\u043e\u0432\u0441\u043a\u0430\u044f";
  const oldHeading = `<span class="text-[#9a3412]" data-astro-cid-zcak6nys>${prefix}</span><span id="0005-0226-title" class="place-title" data-astro-cid-zcak6nys>${placeName}`;
  const newHeading = `<span id="0005-0226-title" class="place-title" data-astro-cid-zcak6nys>${prefix}${placeName}`;
  if (html.split(oldHeading).length !== 2) throw new Error("Expected exactly one incomplete Klimovskaya heading.");

  const oldContents = '<div class="contents-entry contents-level-3" data-contents-entry data-contents-level="3" data-contents-key="0005-0226-heading" data-astro-cid-zcak6nys><a href="#0005-0226-heading" class="contents-link" data-astro-cid-zcak6nys>\u0434\u0435\u0440\u0435\u0432\u043d\u044f \u041a\u043b\u0438\u043c\u043e\u0432\u0441\u043a\u0430\u044f</a></div>';
  const newContents = `<div class="contents-entry contents-level-3" data-contents-entry data-contents-level="3" data-contents-key="0005-0226-heading" data-astro-cid-zcak6nys><a href="#0005-0226-heading" class="contents-link" data-astro-cid-zcak6nys>${prefix}${placeName}</a></div>`;
  if (html.split(oldContents).length !== 2) throw new Error("Expected exactly one short Klimovskaya contents label.");

  const updatedHtml = html.replace(oldHeading, newHeading).replace(oldContents, newContents);
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?").run(updatedHtml, bookId);
}
