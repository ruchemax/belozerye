export function up(db) {
  const bookId = "0005";
  const placeId = "00397";
  const wrongMentionId = "0005-0330-0002";
  const { html: originalHtml } = db.prepare(
    "SELECT html FROM book_documents WHERE book_id = ?"
  ).get(bookId);
  const oldLink = '<a class="place-mention place-name" href="../../places/00397/" target="_top">деревни Шугободи</a>';
  if (originalHtml.split(oldLink).length !== 2) throw new Error("Expected one inline reference to деревни Шугободи");

  const fragmentSequence = db.prepare(`
    INSERT INTO key_sequences (entity, parent_id, last_number) VALUES ('fragments', ?, 1)
    ON CONFLICT (entity, parent_id) DO UPDATE SET last_number = last_number + 1
    RETURNING last_number
  `).get(bookId).last_number;
  if (fragmentSequence > 9999) throw new Error("Fragment sequence exhausted");
  const fragmentId = bookId + "-" + String(fragmentSequence).padStart(4, "0");

  const link = oldLink.replace('<a class="place-mention', '<a id="' + fragmentId + '" class="place-mention');
  let html = originalHtml.replace(oldLink, link);
  const anchorIndex = html.indexOf('id="' + fragmentId + '"');
  const paragraphStart = html.lastIndexOf("<p", anchorIndex);
  const paragraphEnd = html.indexOf("</p>", anchorIndex) + "</p>".length;
  if (paragraphStart < 0 || paragraphEnd < anchorIndex) throw new Error("Missing inline reference paragraph");
  const paragraph = html.slice(paragraphStart, paragraphEnd);
  const headingIndex = html.lastIndexOf('id="0005-0202-place-025"', paragraphStart);
  const nextHeadingIndex = html.indexOf('<h3 ', headingIndex + 1);
  if (headingIndex < 0 || (nextHeadingIndex >= 0 && nextHeadingIndex < paragraphStart)) {
    throw new Error("The Shugo reference is no longer in the Pотребинья record");
  }
  html = html.slice(0, paragraphStart) + '<section class="record inline-place-source">' + paragraph +
    "</section>" + html.slice(paragraphEnd);

  const previous = db.prepare("SELECT position FROM fragments WHERE id = '0005-0330'").get();
  if (!previous) throw new Error("Missing preceding book fragment 0005-0330");
  const position = previous.position + 1;
  const shift = db.prepare("UPDATE fragments SET position = position + 1 WHERE id = ?");
  for (const { id } of db.prepare(
    "SELECT id FROM fragments WHERE book_id = ? AND position >= ? ORDER BY position DESC"
  ).all(bookId, position)) shift.run(id);
  db.prepare(`
    INSERT INTO fragments (id, book_id, source_heading_id, folio, position, link_target_id, raw_json)
    VALUES (?, ?, ?, '465', ?, NULL, ?)
  `).run(fragmentId, bookId, fragmentId, position, JSON.stringify({ inline_place_mention: true }));

  db.prepare("DELETE FROM mention_land_category_owners WHERE mention_id = ?").run(wrongMentionId);
  db.prepare("DELETE FROM mention_land_categories WHERE mention_id = ?").run(wrongMentionId);
  db.prepare("DELETE FROM mention_administrative_units WHERE mention_id = ?").run(wrongMentionId);
  db.prepare("DELETE FROM mentions WHERE id = ?").run(wrongMentionId);

  const mentionNumber = db.prepare(`
    INSERT INTO key_sequences (entity, parent_id, last_number) VALUES ('mentions', ?, 1)
    ON CONFLICT (entity, parent_id) DO UPDATE SET last_number = last_number + 1
    RETURNING last_number
  `).get(fragmentId).last_number;
  if (mentionNumber > 9999) throw new Error("Mention sequence exhausted for " + fragmentId);
  const mentionId = fragmentId + "-" + String(mentionNumber).padStart(4, "0");
  db.prepare(`
    INSERT INTO mentions (id, place_id, fragment_id, source_name, match_reliability)
    VALUES (?, ?, ?, 'деревни Шугободи', 'exact')
  `).run(mentionId, placeId, fragmentId);
  db.prepare(`
    INSERT INTO mention_administrative_units (mention_id, administrative_unit_id, context_key)
    SELECT ?, administrative_unit_id, context_key FROM mention_administrative_units
    WHERE mention_id = '0005-0320-0001'
  `).run(mentionId);
  db.prepare(`
    INSERT INTO mention_land_categories (mention_id, position, code, label, display_period)
    SELECT ?, position, code, label, display_period FROM mention_land_categories
    WHERE mention_id = '0005-0320-0001'
  `).run(mentionId);
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?").run(html, bookId);
}
