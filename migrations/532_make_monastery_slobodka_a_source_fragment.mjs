export const up = (db) => {
  const placeId = "00411";
  const bookId = "0005";
  const sourceHeadingId = "0005-0201-place-002";
  const oldFragmentId = "0005-0201";
  const fragmentId = "0005-0334";
  const oldMention = db.prepare("SELECT * FROM mentions WHERE place_id = ? AND fragment_id = ?").get(placeId, oldFragmentId);
  if (!oldMention) throw new Error("The monastery slobodka mention was not found.");
  if (db.prepare("SELECT 1 FROM fragments WHERE id = ?").get(fragmentId)) {
    throw new Error("Fragment 0005-0334 is already assigned.");
  }

  const dbHtml = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId)?.html;
  const sectionStart = dbHtml?.indexOf(`<div class="village-record place-record" data-astro-cid-zcak6nys><h3 id="${sourceHeadingId}"`);
  if (sectionStart === undefined || sectionStart < 0) {
    throw new Error("The monastery slobodka source record was not found in book 0005.");
  }
  const sectionEnd = dbHtml.indexOf("</div></div>", sectionStart);
  if (sectionEnd < 0) throw new Error("The monastery slobodka source record is not closed correctly.");
  const oldSection = dbHtml.slice(sectionStart, sectionEnd + "</div></div>".length);
  const newSection = oldSection
    .replace(/^<div class="village-record place-record"/u, `<section id="${sourceHeadingId}" class="village-record place-record"`)
    .replace(/<\/div><\/div>$/u, "</div></section>");

  const laterFragments = db.prepare("SELECT id FROM fragments WHERE book_id = ? AND position >= 153 ORDER BY position DESC").all(bookId);
  for (const { id } of laterFragments) {
    db.prepare("UPDATE fragments SET position = position + 1 WHERE id = ?").run(id);
  }
  db.prepare(`
    INSERT INTO fragments (id, book_id, source_heading_id, folio, position, link_target_id, raw_json)
    VALUES (?, ?, ?, '431', 153, ?, '{}')
  `).run(fragmentId, bookId, sourceHeadingId, placeId);

  const newMentionId = `${fragmentId}-0001`;
  db.prepare(`
    INSERT INTO mentions (id, place_id, fragment_id, source_name, match_reliability, match_reason)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(newMentionId, oldMention.place_id, fragmentId, oldMention.source_name, oldMention.match_reliability, oldMention.match_reason);
  for (const table of ["mention_administrative_units", "mention_land_categories", "mention_land_category_owners"]) {
    db.prepare(`UPDATE ${table} SET mention_id = ? WHERE mention_id = ?`).run(newMentionId, oldMention.id);
  }
  db.prepare("UPDATE place_name_states SET source_mention_id = ? WHERE source_mention_id = ?").run(newMentionId, oldMention.id);
  db.prepare("DELETE FROM mentions WHERE id = ?").run(oldMention.id);

  const updatedHtml = dbHtml.slice(0, sectionStart) + newSection + dbHtml.slice(sectionEnd + "</div></div>".length);
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?").run(updatedHtml, bookId);
};
