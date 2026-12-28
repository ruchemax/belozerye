export function up(db) {
  const bookId = "0005";
  const name = "Луковец";
  const sourceName = "Луковцов";
  const paragraphId = "0005-0417-paragraph";
  const passage = `<p id="${paragraphId}" class="record-prose">Да монастырская пожня за рекою за Шексною под ${sourceName},`;
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  if (html.split(passage).length !== 2) throw new Error("Expected one Lukovets reference in the monastery meadow record.");

  const reserveNumber = db.prepare(`
    INSERT INTO key_sequences (entity, parent_id, last_number) VALUES (?, ?, 1)
    ON CONFLICT (entity, parent_id) DO UPDATE SET last_number = last_number + 1
    RETURNING last_number
  `);
  const reserveId = (entity, parentId, width = 4) => {
    const number = String(reserveNumber.get(entity, parentId).last_number);
    if (number.length > width) throw new Error(`Identifiers exhausted for ${entity}.`);
    const suffix = number.padStart(width, "0");
    return parentId ? `${parentId}-${suffix}` : suffix;
  };
  const placeId = reserveId("places", "", 5);
  const fragmentId = reserveId("fragments", bookId);
  const mentionId = reserveId("mentions", fragmentId);
  const nameId = reserveId("place_names", placeId);
  const stateId = reserveId("place_name_states", placeId);
  const { position } = db.prepare("SELECT position FROM fragments WHERE id = '0005-0417' AND book_id = ?").get(bookId);
  const following = db.prepare("SELECT id FROM fragments WHERE book_id = ? AND position >= ? ORDER BY position DESC");
  const shift = db.prepare("UPDATE fragments SET position = position + 1 WHERE id = ?");
  for (const { id } of following.all(bookId, position)) shift.run(id);

  db.prepare("INSERT INTO places (id, name, name_origin, type_code, status_code) VALUES (?, ?, 'observed', 'selo', 'not_extant')")
    .run(placeId, name);
  db.prepare("INSERT INTO place_geometries (place_id, longitude, latitude) VALUES (?, ?, ?)")
    .run(placeId, 37 + 43 / 60 + 28.125 / 3600, 59 + 5 / 60 + 51.268 / 3600);
  db.prepare(`
    INSERT INTO fragments (id, book_id, source_heading_id, folio, position, raw_json)
    VALUES (?, ?, ?, '431об.', ?, ?)
  `).run(fragmentId, bookId, fragmentId, position, JSON.stringify({
    inline_place_mention: true,
    source_context_paragraph_id: paragraphId,
    source_context_paragraph_only: true,
    administrative_context_partial: true
  }));
  db.prepare("INSERT INTO mentions (id, place_id, fragment_id, source_name, match_reliability) VALUES (?, ?, ?, ?, 'exact')")
    .run(mentionId, placeId, fragmentId, sourceName);
  db.prepare("INSERT INTO place_names (id, place_id, name, name_kind) VALUES (?, ?, ?, 'attested')")
    .run(nameId, placeId, name);
  db.prepare(`
    INSERT INTO place_name_states
      (id, place_id, place_name_id, source_mention_id, observed_year, display_period, assertion_kind, position)
    VALUES (?, ?, ?, ?, '1626/27', '1626/27', 'observed', 0)
  `).run(stateId, placeId, nameId, mentionId);
  db.prepare(`
    INSERT INTO mention_administrative_units (mention_id, administrative_unit_id, context_key)
    SELECT ?, id, 'uezd' FROM administrative_units WHERE kind = 'uezd' AND name = 'Белозерский'
  `).run(mentionId);
  db.prepare("INSERT INTO mention_land_categories (mention_id, position, label) VALUES (?, 0, 'Не указана')")
    .run(mentionId);

  const link = `<a id="${fragmentId}" class="place-mention place-name" href="../../places/${placeId}/" target="_top">${sourceName}</a>`;
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?")
    .run(html.replace(passage, passage.replace(sourceName, link)), bookId);
}
