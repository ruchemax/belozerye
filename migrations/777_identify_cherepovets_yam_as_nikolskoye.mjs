export function up(db) {
  const bookId = "0003";
  const placeId = "00327";
  const sourceName = "Череповского яму";
  const paragraphId = "sheksna-ferry-1585";
  const opening = '<p class="record-prose">На реке же на Шексне';
  const context = "на ямской дороге у Череповского яму на усть реки Ягорбы";
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId) ?? {};
  if (html?.split(opening).length !== 2 || html.split(context).length !== 2) {
    throw new Error("Expected one Cherepovets yam reference in the ferry paragraph.");
  }

  const reserveNumber = db.prepare(`
    UPDATE key_sequences SET last_number = last_number + 1
    WHERE entity = ? AND parent_id = ?
    RETURNING last_number
  `);
  const reserveId = (entity, parentId) => {
    const row = reserveNumber.get(entity, parentId);
    if (!row) throw new Error(`Missing sequence for ${entity}: ${parentId}`);
    return `${parentId}-${String(row.last_number).padStart(4, "0")}`;
  };
  const fragmentId = reserveId("fragments", bookId);
  const mentionId = `${fragmentId}-0001`;
  const nameId = reserveId("place_names", placeId);
  const stateId = reserveId("place_name_states", placeId);
  const { position } = db.prepare(
    "SELECT MIN(position) - 1 AS position FROM fragments WHERE book_id = ?"
  ).get(bookId);

  db.prepare(`
    INSERT INTO fragments (id, book_id, source_heading_id, folio, position, raw_json)
    VALUES (?, ?, ?, '1506', ?, ?)
  `).run(fragmentId, bookId, fragmentId, position, JSON.stringify({
    inline_place_mention: true,
    source_context_paragraph_id: paragraphId,
    source_context_paragraph_only: true
  }));
  db.prepare(`
    INSERT INTO mentions (id, place_id, fragment_id, source_name, match_reliability)
    VALUES (?, ?, ?, ?, 'exact')
  `).run(mentionId, placeId, fragmentId, sourceName);
  db.prepare("INSERT INTO place_names (id, place_id, name, name_kind) VALUES (?, ?, ?, 'attested')")
    .run(nameId, placeId, "Череповский ям");
  db.prepare(`
    INSERT INTO place_name_states
      (id, place_id, place_name_id, source_mention_id, observed_year, display_period, assertion_kind, position)
    VALUES (?, ?, ?, ?, '1585', '1585', 'observed', 0)
  `).run(stateId, placeId, nameId, mentionId);

  const link = `<a id="${fragmentId}" class="place-mention place-name" href="../../places/${placeId}/" target="_top">${sourceName}</a>`;
  const updated = html.replace(opening, opening.replace("<p ", `<p id="${paragraphId}" `))
    .replace(context, context.replace(sourceName, link));
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?").run(updated, bookId);
}
