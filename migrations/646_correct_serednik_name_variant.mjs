export function up(db) {
  const bookId = "0005";
  const placeId = "00408";
  const mentionId = "0005-0331-0001";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  const oldHeadingText = "деревня Рослино, Серевник тож";
  const newHeadingText = "деревня Рослино, Серевник [Середник] тож";
  if (html.split(oldHeadingText).length !== 3) {
    throw new Error("Expected the contents entry and source heading with the name variant Серевник.");
  }
  if (!db.prepare("SELECT 1 FROM mentions WHERE id = ? AND place_id = ? AND source_name = ?")
    .get(mentionId, placeId, `Да к монастырю ${oldHeadingText}`)) {
    throw new Error("The Roslino mention is not attached to the expected place card.");
  }
  if (!db.prepare("SELECT 1 FROM place_names WHERE id = ? AND place_id = ? AND name = 'Серевник'")
    .get("00408-0002", placeId)) {
    throw new Error("The expected alternate name Серевник was not found on the Roslino card.");
  }

  db.prepare("UPDATE book_documents SET html = replace(html, ?, ?) WHERE book_id = ?")
    .run(oldHeadingText, newHeadingText, bookId);
  db.prepare("UPDATE mentions SET source_name = ? WHERE id = ?")
    .run(`Да к монастырю ${newHeadingText}`, mentionId);
  db.prepare("UPDATE place_names SET name = 'Середник' WHERE id = '00408-0002' AND place_id = ?")
    .run(placeId);
}
