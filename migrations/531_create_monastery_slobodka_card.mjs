export const up = (db) => {
  const bookId = "0005";
  const fragmentId = "0005-0201";
  const heading = '<span class="place-title" data-astro-cid-zcak6nys>слоботка</span>';
  const linkedHeading = '<a class="place-title-link" href="../../places/00411/" data-astro-cid-zcak6nys>слоботка</a>';
  const document = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  if (!document || !document.html.includes(heading)) {
    throw new Error("The monastery slobodka source heading was not found in book 0005.");
  }
  if (db.prepare("SELECT 1 FROM places WHERE id = ?").get("00411")) {
    throw new Error("Place 00411 is already assigned.");
  }

  const sequenceFloor = db.prepare("SELECT MAX(CAST(id AS INTEGER)) AS value FROM places").get().value ?? 0;
  db.prepare(`
    INSERT INTO key_sequences (entity, parent_id, last_number) VALUES ('places', '', ?)
    ON CONFLICT (entity, parent_id) DO UPDATE
      SET last_number = MAX(key_sequences.last_number, excluded.last_number)
  `).run(sequenceFloor);
  const placeNumber = db.prepare(`
    UPDATE key_sequences SET last_number = last_number + 1
    WHERE entity = 'places' AND parent_id = '' RETURNING last_number
  `).get().last_number;
  const placeId = String(placeNumber).padStart(5, "0");
  if (placeId !== "00411") throw new Error("Unexpected place number " + placeId + ".");

  const type = db.prepare("SELECT code FROM place_types WHERE code = ?").get("slobodka");
  if (!type) db.prepare("INSERT INTO place_types (code, label) VALUES (?, ?)").run("slobodka", "Слободка");
  db.prepare("INSERT INTO places (id, name, name_origin, type_code, status_code) VALUES (?, ?, 'observed', ?, 'unknown')")
    .run(placeId, "Слоботка", "slobodka");
  db.prepare("INSERT INTO place_names (id, place_id, name, language, name_kind) VALUES (?, ?, ?, 'ru', 'attested')")
    .run(`${placeId}-0001`, placeId, "Слоботка");

  const mentionRows = db.prepare("SELECT id FROM mentions WHERE fragment_id = ?").all(fragmentId);
  const maxMentionNumber = mentionRows.reduce((max, { id }) => Math.max(max, Number(id.slice(fragmentId.length + 1)) || 0), 0);
  db.prepare(`
    INSERT INTO key_sequences (entity, parent_id, last_number) VALUES ('mentions', ?, ?)
    ON CONFLICT (entity, parent_id) DO UPDATE
      SET last_number = MAX(key_sequences.last_number, excluded.last_number)
  `).run(fragmentId, maxMentionNumber);
  const mentionNumber = db.prepare(`
    UPDATE key_sequences SET last_number = last_number + 1
    WHERE entity = 'mentions' AND parent_id = ? RETURNING last_number
  `).get(fragmentId).last_number;
  const mentionId = `${fragmentId}-${String(mentionNumber).padStart(4, "0")}`;

  db.prepare(`
    INSERT INTO mentions (id, place_id, fragment_id, source_name, match_reliability)
    VALUES (?, ?, ?, ?, 'exact')
  `).run(mentionId, placeId, fragmentId, "слоботка");
  db.prepare(`
    INSERT INTO place_name_states
      (id, place_id, place_name_id, type_code, source_mention_id, observed_year, display_period, assertion_kind, position)
    VALUES (?, ?, ?, 'slobodka', ?, '1626/27', '1626/27', 'observed', 0)
  `).run(`${placeId}-0001`, placeId, `${placeId}-0001`, mentionId);

  const unitId = (kind, name) => {
    const row = db.prepare("SELECT id FROM administrative_units WHERE kind = ? AND name = ?").get(kind, name);
    if (!row) throw new Error(`Missing administrative unit ${kind}: ${name}.`);
    return row.id;
  };
  for (const [kind, name] of [
    ["uezd", "Белозерский"],
    ["stan", "Надпорожский"],
    ["volost", "Череповец"]
  ]) {
    db.prepare(`
      INSERT INTO mention_administrative_units (mention_id, administrative_unit_id, context_key)
      VALUES (?, ?, ?)
    `).run(mentionId, unitId(kind, name), kind);
  }
  db.prepare(`
    INSERT INTO mention_land_categories (mention_id, position, code, label)
    VALUES (?, 0, 'monastery', 'Монастырская')
  `).run(mentionId);

  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?")
    .run(document.html.replace(heading, linkedHeading), bookId);
};
