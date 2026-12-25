export function up(db) {
  const bookId = "0005";
  const placeId = "00402";
  const sourceMention = "0005-0325-0001";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  const context = db.prepare("SELECT position, folio FROM fragments WHERE id = '0005-0379'").get();
  const passage = /<p(?= data-astro-cid-zcak6nys>Пашьни паханые середние земли осмнатцать четвертей)([^<]*<a)(?= class="place-mention place-name" href="\.\.\/\.\.\/places\/00402\/" target="_top">деревни Погорелки<\/a>)/u;
  if (!context || !passage.test(html)) throw new Error("The Pogorelka mention in the Oleksina record was not found.");

  const max = db.prepare("SELECT MAX(CAST(SUBSTR(id, 6) AS INTEGER)) AS number FROM fragments WHERE book_id = ?")
    .get(bookId).number;
  const { last_number } = db.prepare(`
    UPDATE key_sequences SET last_number = MAX(last_number, ?) + 1
    WHERE entity = 'fragments' AND parent_id = ? RETURNING last_number
  `).get(max, bookId);
  const fragmentId = `${bookId}-${String(last_number).padStart(4, "0")}`;
  const linkId = `${fragmentId}-mention`;
  const mentionId = `${fragmentId}-0001`;
  const position = context.position + 1;
  const following = db.prepare("SELECT id FROM fragments WHERE book_id = ? AND position >= ? ORDER BY position DESC")
    .all(bookId, position);
  const shift = db.prepare("UPDATE fragments SET position = position + 1 WHERE id = ?");
  for (const { id } of following) shift.run(id);

  db.prepare(`
    INSERT INTO fragments (id, book_id, source_heading_id, folio, position, raw_json)
    VALUES (?, ?, ?, ?, ?, '{"inline_place_mention":true}')
  `).run(fragmentId, bookId, linkId, context.folio, position);
  db.prepare(`
    INSERT INTO mentions (id, place_id, fragment_id, source_name, match_reliability)
    VALUES (?, ?, ?, 'деревни Погорелки', 'exact')
  `).run(mentionId, placeId, fragmentId);
  db.prepare(`
    INSERT INTO mention_administrative_units (mention_id, administrative_unit_id, context_key, display_label)
    SELECT ?, administrative_unit_id, context_key, display_label FROM mention_administrative_units WHERE mention_id = ?
  `).run(mentionId, sourceMention);
  db.prepare(`
    INSERT INTO mention_land_categories (mention_id, position, code, label, display_period)
    SELECT ?, position, code, label, display_period FROM mention_land_categories WHERE mention_id = ?
  `).run(mentionId, sourceMention);

  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?")
    .run(html.replace(passage, `<p id="${fragmentId}"$1 id="${linkId}"`), bookId);
}
