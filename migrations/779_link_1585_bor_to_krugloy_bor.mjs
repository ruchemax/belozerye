export function up(db) {
  const bookId = "0003";
  const placeId = "00478";
  const sourceName = "деревнею под Бором";
  const paragraphId = "topromskoy-fish-weir-1585";
  const opening = '<p class="record-prose">Ез Топромской';
  const context = "под архиепископлевою деревнею под Бором от митрополича";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId) ?? {};
  if (html?.split(opening).length !== 2 || html.split(context).length !== 2) {
    throw new Error("Expected one Bor reference in the Topromskoy fish weir paragraph.");
  }

  const reserveNumber = db.prepare(`
    INSERT INTO key_sequences (entity, parent_id, last_number) VALUES (?, ?, ?)
    ON CONFLICT (entity, parent_id) DO UPDATE
    SET last_number = MAX(key_sequences.last_number + 1, excluded.last_number)
    RETURNING last_number
  `);
  const reserveId = (entity, parentId) => {
    const { nextNumber } = db.prepare(`
      SELECT COALESCE(MAX(CAST(SUBSTR(id, 7) AS INTEGER)), 0) + 1 AS nextNumber
      FROM ${entity} WHERE id LIKE ?
    `).get(`${parentId}-%`);
    const row = reserveNumber.get(entity, parentId, nextNumber);
    return `${parentId}-${String(row.last_number).padStart(4, "0")}`;
  };
  const fragmentId = reserveId("fragments", bookId);
  const mentionId = `${fragmentId}-0001`;
  const nameId = reserveId("place_names", placeId);
  const stateId = reserveId("place_name_states", placeId);
  const yam = db.prepare(`
    SELECT position FROM fragments
    WHERE book_id = ? AND json_extract(raw_json, '$.source_context_paragraph_id') = 'sheksna-ferry-1585'
  `).get(bookId);
  const uezd = db.prepare("SELECT id FROM administrative_units WHERE kind = 'uezd' AND name = 'Белозерский'").get();
  if (!yam || !uezd) throw new Error("Missing local source context for the Bor mention.");

  db.prepare(`
    INSERT INTO fragments (id, book_id, source_heading_id, folio, position, raw_json)
    VALUES (?, ?, ?, '1505об.', ?, ?)
  `).run(fragmentId, bookId, fragmentId, yam.position - 1, JSON.stringify({
    inline_place_mention: true,
    source_context_paragraph_id: paragraphId,
    source_context_paragraph_only: true,
    administrative_context_partial: true
  }));
  const reason = "В 1585 году деревня под Бором упомянута как владение ростовского архиепископа у Топромского еза. В 1626/27 году пустошь Круглой Бор записана в вотчине ростовского митрополита в Череповской волости.";
  db.prepare(`
    INSERT INTO mentions (id, place_id, fragment_id, source_name, match_reliability, match_reason)
    VALUES (?, ?, ?, ?, 'probable', ?)
  `).run(mentionId, placeId, fragmentId, sourceName, reason);
  db.prepare("INSERT INTO mention_administrative_units (mention_id, administrative_unit_id, context_key) VALUES (?, ?, 'uezd')")
    .run(mentionId, uezd.id);
  db.prepare("INSERT INTO mention_land_categories (mention_id, position, code, label) VALUES (?, 0, 'metropolitan', 'Митрополичья')")
    .run(mentionId);
  db.prepare("INSERT INTO place_names (id, place_id, name, name_kind) VALUES (?, ?, 'Бор', 'attested')")
    .run(nameId, placeId);
  db.prepare(`
    INSERT INTO place_name_states
      (id, place_id, place_name_id, type_code, source_mention_id, observed_year, display_period, assertion_kind, position)
    VALUES (?, ?, ?, 'village', ?, '1585', '1585', 'observed', 0)
  `).run(stateId, placeId, nameId, mentionId);

  const link = `<a id="${fragmentId}" class="place-mention place-name" href="../../places/${placeId}/" target="_top" title="Предположительное отождествление с пустошью Круглой Бор">${sourceName}</a>`;
  const updated = html.replace(opening, opening.replace("<p ", `<p id="${paragraphId}" `))
    .replace(context, context.replace(sourceName, link));
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?").run(updated, bookId);
}
