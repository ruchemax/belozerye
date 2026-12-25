export function up(db) {
  const bookId = "0005";
  const placeId = "00404";
  const modelMentionId = "0005-0327-0001";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  const context = db.prepare(`
    SELECT source_heading_id, folio, position FROM fragments WHERE id = '0005-0402' AND book_id = ?
  `).get(bookId);
  const record = /<section id="0005-0402"[^>]*>[\s\S]*?<\/section>/u.exec(html)?.[0];
  const before = "живет на Ковалове? в той же митрополичье вотчине";
  if (!context || !record || record.split(before).length !== 2) throw new Error("Expected one Kovalove reading in the Ganina record.");

  const { last_number: number } = db.prepare(`
    UPDATE key_sequences SET last_number = MAX(last_number, (
      SELECT MAX(CAST(SUBSTR(id, 6) AS INTEGER)) FROM fragments WHERE book_id = ?
    )) + 1
    WHERE entity = 'fragments' AND parent_id = ? RETURNING last_number
  `).get(bookId, bookId);
  const fragmentId = `${bookId}-${String(number).padStart(4, "0")}`;
  const mentionId = `${fragmentId}-0001`;
  const following = db.prepare(`
    SELECT id FROM fragments WHERE book_id = ? AND position > ? ORDER BY position DESC
  `).all(bookId, context.position);
  const shift = db.prepare("UPDATE fragments SET position = position + 1 WHERE id = ?");
  for (const { id } of following) shift.run(id);

  db.prepare(`
    INSERT INTO fragments (id, book_id, source_heading_id, folio, position, raw_json)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(fragmentId, bookId, fragmentId, context.folio, context.position + 1, JSON.stringify({
    inline_place_mention: true,
    source_context_heading_id: context.source_heading_id
  }));
  const sourceName = "Ковалове? [Сандалове]";
  const reason = "В записи о Ганиной назван пустой двор Демки Степанова. В Сандаловой упомянут двор Демки Степанова в той же митрополичьей вотчине.";
  db.prepare(`
    INSERT INTO mentions (id, place_id, fragment_id, source_name, match_reliability, match_reason)
    VALUES (?, ?, ?, ?, 'probable', ?)
  `).run(mentionId, placeId, fragmentId, sourceName, reason);
  db.prepare(`
    INSERT INTO mention_administrative_units (mention_id, administrative_unit_id, context_key, display_label)
    SELECT ?, administrative_unit_id, context_key, display_label
    FROM mention_administrative_units WHERE mention_id = ?
  `).run(mentionId, modelMentionId);
  db.prepare(`
    INSERT INTO mention_land_categories (mention_id, position, code, label, display_period)
    SELECT ?, position, code, label, display_period FROM mention_land_categories WHERE mention_id = ?
  `).run(mentionId, modelMentionId);
  db.prepare(`
    INSERT INTO mention_land_category_owners (mention_id, land_category_position, land_owner_id, position)
    SELECT ?, land_category_position, land_owner_id, position
    FROM mention_land_category_owners WHERE mention_id = ?
  `).run(mentionId, modelMentionId);

  const link = `<a id="${fragmentId}" class="place-mention place-name" href="../../places/${placeId}/" target="_top" title="Предположительное соответствие. ${reason}">${sourceName}</a>`;
  const updatedRecord = record.replace(before, before.replace("Ковалове?", link));
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?")
    .run(html.replace(record, updatedRecord), bookId);
}
