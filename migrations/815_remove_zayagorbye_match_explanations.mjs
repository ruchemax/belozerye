export function up(db) {
  const bookId = "0003";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  const mentions = db.prepare(`
    SELECT id, fragment_id, place_id, match_reason
    FROM mentions
    WHERE id IN ('0003-0076-0001', '0003-0077-0001', '0003-0078-0001', '0003-0080-0001')
  `).all();
  if (mentions.length !== 4) throw new Error("Expected four Zayagorbye settlement references.");

  const clearReason = db.prepare("UPDATE mentions SET match_reason = NULL WHERE id = ?");
  let updated = html;
  for (const { id, fragment_id: fragmentId, place_id: placeId, match_reason: reason } of mentions) {
    const opening = `<a id="${fragmentId}" class="place-mention place-name" href="../../places/${placeId}/" target="_top"`;
    const original = `${opening} title="${reason}">`;
    if (!reason || updated.split(original).length !== 2) throw new Error(`Expected one tooltip for ${id}.`);
    updated = updated.replace(original, `${opening}>`);
    clearReason.run(id);
  }
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?").run(updated, bookId);
}
