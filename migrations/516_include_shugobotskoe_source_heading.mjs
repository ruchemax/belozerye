export function up(db) {
  const bookId = "0005";
  const { html: original } = db.prepare(
    "SELECT html FROM book_documents WHERE book_id = ?"
  ).get(bookId);
  const anchor = original.indexOf('id="0005-0333"');
  if (anchor < 0) throw new Error("Missing inline Shugo reference anchor");
  const inlineStart = original.lastIndexOf('<section class="record inline-place-source">', anchor);
  const inlineEnd = original.indexOf("</section>", anchor) + "</section>".length;
  const paragraphStart = original.lastIndexOf("<p", anchor);
  const paragraphEnd = original.indexOf("</p>", anchor) + "</p>".length;
  const headingStart = original.lastIndexOf('<h3 id="0005-0202-place-025"', inlineStart);
  const villageLinesStart = original.lastIndexOf('<div class="village-lines"', inlineStart);
  const villageLinesEnd = original.indexOf("</div>", inlineEnd) + "</div>".length;
  if ([inlineStart, paragraphStart, headingStart, villageLinesStart].some((index) => index < 0)
      || paragraphEnd <= paragraphStart || inlineEnd <= inlineStart || villageLinesEnd <= inlineEnd
      || villageLinesStart < headingStart) {
    throw new Error("Could not isolate the complete Pотребинья source record");
  }
  if (original.slice(headingStart, inlineStart).includes("<h3 ") === false) {
    throw new Error("Missing Pотребинья source heading");
  }
  const completeSource = '<section class="record inline-place-source">' +
    original.slice(headingStart, inlineStart) +
    original.slice(paragraphStart, paragraphEnd) +
    original.slice(inlineEnd, villageLinesEnd) +
    "</section>";
  const html = original.slice(0, headingStart) + completeSource + original.slice(villageLinesEnd);
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?").run(html, bookId);
}
