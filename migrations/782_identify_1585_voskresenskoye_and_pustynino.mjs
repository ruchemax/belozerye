const places = [
  { id: "00412", text: "села Воскресенского", name: "Воскресенское", type: "selo", category: "Митрополичья", code: "metropolitan" },
  { id: "00364", text: "деревни Пустынина", name: "Пустынино", type: "village", category: "Не указана", code: null, volost: true }
];

export function up(db) {
  const bookId = "0003";
  const paragraphId = "sheksna-ferry-1585";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId) ?? {};
  const paragraph = html?.match(/<p id="sheksna-ferry-1585"[^>]*>[\s\S]*?<\/p>/u)?.[0];
  const yam = db.prepare(`
    SELECT position FROM fragments
    WHERE book_id = ? AND json_extract(raw_json, '$.source_context_paragraph_id') = ?
  `).get(bookId, paragraphId);
  if (!paragraph || !yam || places.some(({ text }) => paragraph.split(text).length !== 2)) {
    throw new Error("Missing the ferry paragraph or its settlement references.");
  }

  const reserveNumber = db.prepare(`
    INSERT INTO key_sequences (entity, parent_id, last_number) VALUES (?, ?, ?)
    ON CONFLICT (entity, parent_id) DO UPDATE
    SET last_number = MAX(key_sequences.last_number + 1, excluded.last_number)
    RETURNING last_number
  `);
  const reserveId = (entity, parentId) => {
    const { nextNumber } = db.prepare(`
      SELECT COALESCE(MAX(CAST(SUBSTR(id, ?) AS INTEGER)), 0) + 1 AS nextNumber
      FROM ${entity} WHERE id LIKE ?
    `).get(parentId.length + 2, `${parentId}-%`);
    const row = reserveNumber.get(entity, parentId, nextNumber);
    return `${parentId}-${String(row.last_number).padStart(4, "0")}`;
  };
  const following = db.prepare("SELECT id FROM fragments WHERE book_id = ? AND position > ? ORDER BY position DESC")
    .all(bookId, yam.position);
  const shift = db.prepare("UPDATE fragments SET position = position + ? WHERE id = ?");
  for (const { id } of following) shift.run(places.length, id);

  const unitId = db.prepare("SELECT id FROM administrative_units WHERE kind = ? AND name = ?");
  const addUnit = db.prepare("INSERT INTO mention_administrative_units (mention_id, administrative_unit_id, context_key) VALUES (?, ?, ?)");
  let updated = paragraph;
  for (const [index, place] of places.entries()) {
    const fragmentId = reserveId("fragments", bookId);
    const mentionId = `${fragmentId}-0001`;
    const nameId = reserveId("place_names", place.id);
    const stateId = reserveId("place_name_states", place.id);
    db.prepare(`
      INSERT INTO fragments (id, book_id, source_heading_id, folio, position, raw_json)
      VALUES (?, ?, ?, '1506об.', ?, ?)
    `).run(fragmentId, bookId, fragmentId, yam.position + index + 1, JSON.stringify({
      inline_place_mention: true,
      source_context_paragraph_id: paragraphId,
      source_context_paragraph_only: true,
      administrative_context_partial: true
    }));
    db.prepare(`
      INSERT INTO mentions (id, place_id, fragment_id, source_name, match_reliability)
      VALUES (?, ?, ?, ?, 'exact')
    `).run(mentionId, place.id, fragmentId, place.text);
    addUnit.run(mentionId, unitId.get("uezd", "Белозерский").id, "uezd");
    if (place.volost) addUnit.run(mentionId, unitId.get("volost", "Череповец").id, "volost");
    db.prepare("INSERT INTO mention_land_categories (mention_id, position, code, label) VALUES (?, 0, ?, ?)")
      .run(mentionId, place.code, place.category);
    db.prepare("INSERT INTO place_names (id, place_id, name, name_kind) VALUES (?, ?, ?, 'attested')")
      .run(nameId, place.id, place.name);
    db.prepare(`
      INSERT INTO place_name_states
        (id, place_id, place_name_id, type_code, source_mention_id, observed_year, display_period, assertion_kind, position)
      VALUES (?, ?, ?, ?, ?, '1585', '1585', 'observed', 0)
    `).run(stateId, place.id, nameId, place.type, mentionId);
    updated = updated.replace(place.text,
      `<a id="${fragmentId}" class="place-mention place-name" href="../../places/${place.id}/" target="_top">${place.text}</a>`);
  }
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?").run(html.replace(paragraph, updated), bookId);
}
