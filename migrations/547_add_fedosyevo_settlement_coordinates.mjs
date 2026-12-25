// NasPunkt points in WGS 84, using the same Pulkovo 1942 transformation as the earlier import.
const records = [
  ["003", "Федосьево", "selo", "432", 144, "Федосьево", 37.928101, 59.126652],
  ["005", "Матырино Болшое", "village", "433об.", 323, "Матурино", 37.941338, 59.102672],
  ["006", "Матенга", "pustosh", "433об.", 149, "Матинка", 37.992485, 59.066985],
  ["007", "Блиново", "pustosh", "434", 146, "Блиново", 38.002656, 59.060785],
  ["008", "Молота", "pustosh", "434", 147, "Малата", 37.989185, 59.052308]
];

export function up(db) {
  const bookId = "0005";
  const fedosyevoFragment = "0005-0335";
  const document = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  const fedosyevo = db.prepare("SELECT position FROM fragments WHERE id = ? AND book_id = ?")
    .get(fedosyevoFragment, bookId);
  if (!document || !fedosyevo) throw new Error("The Fedosyevo source record was not found.");

  const raiseSequence = db.prepare(`
    UPDATE key_sequences SET last_number = MAX(last_number, ?) WHERE entity = ? AND parent_id = ?
  `);
  raiseSequence.run(db.prepare("SELECT MAX(CAST(id AS INTEGER)) AS number FROM places").get().number, "places", "");
  const maxFragment = db.prepare("SELECT MAX(CAST(SUBSTR(id, 6) AS INTEGER)) AS number FROM fragments WHERE book_id = ?")
    .get(bookId).number;
  raiseSequence.run(maxFragment, "fragments", bookId);
  const reserveNumber = db.prepare(`
    UPDATE key_sequences SET last_number = last_number + 1
    WHERE entity = ? AND parent_id = ? RETURNING last_number
  `);

  const following = db.prepare("SELECT id FROM fragments WHERE book_id = ? AND position > ? ORDER BY position DESC")
    .all(bookId, fedosyevo.position);
  const shift = db.prepare("UPDATE fragments SET position = position + ? WHERE id = ?");
  for (const { id } of following) shift.run(records.length - 1, id);

  const addPlace = db.prepare("INSERT INTO places (id, name, name_origin, type_code, status_code) VALUES (?, ?, 'observed', ?, 'unknown')");
  const addName = db.prepare("INSERT INTO place_names (id, place_id, name, language, name_kind) VALUES (?, ?, ?, 'ru', 'attested')");
  const addMention = db.prepare("INSERT INTO mentions (id, place_id, fragment_id, source_name, match_reliability) VALUES (?, ?, ?, ?, 'exact')");
  const addState = db.prepare(`
    INSERT INTO place_name_states
      (id, place_id, place_name_id, type_code, source_mention_id, observed_year, display_period, assertion_kind, position)
    VALUES (?, ?, ?, ?, ?, '1626/27', '1626/27', 'observed', 0)
  `);
  const addGeometry = db.prepare("INSERT INTO place_geometries (place_id, longitude, latitude, location_note) VALUES (?, ?, ?, ?)");
  const addContext = db.prepare(`
    INSERT INTO mention_administrative_units (mention_id, administrative_unit_id, context_key)
    SELECT ?, administrative_unit_id, context_key FROM mention_administrative_units WHERE mention_id = '0005-0334-0001'
  `);
  const addLandCategory = db.prepare(`
    INSERT INTO mention_land_categories (mention_id, position, code, label) VALUES (?, 0, 'patriarchal', 'Патриаршая')
  `);

  let html = document.html;
  for (const [index, [suffix, name, type, folio, objectId, databaseName, longitude, latitude]] of records.entries()) {
    const headingId = `0005-0201-place-${suffix}`;
    const placeId = String(reserveNumber.get("places", "").last_number).padStart(5, "0");
    const fragmentId = index === 0
      ? fedosyevoFragment
      : `${bookId}-${String(reserveNumber.get("fragments", bookId).last_number).padStart(4, "0")}`;
    const titleId = `${fragmentId}-title`;
    const heading = new RegExp(`<h[23] id="${headingId}"[^>]*>[\\s\\S]*?</h[23]>`, "u");
    const markup = heading.exec(html)?.[0];
    if (!markup?.includes('<span class="place-title"')) throw new Error(`The settlement title ${headingId} was not found.`);
    const title = markup.replace('<span class="place-title"', `<span id="${titleId}" class="place-title"`);
    html = html.replace(markup, title);

    addPlace.run(placeId, name, type);
    if (index === 0) {
      db.prepare("UPDATE fragments SET folio = ?, link_target_id = ?, raw_json = ? WHERE id = ?")
        .run(folio, titleId, JSON.stringify({ source_name_override: "Село Федосьево" }), fragmentId);
      db.prepare("UPDATE churches SET location_place_id = ? WHERE id IN (SELECT church_id FROM church_sources WHERE fragment_id = ?)")
        .run(placeId, fragmentId);
    } else {
      const record = new RegExp(`<div( class="(?:village|land)-record place-record[^"]*"[^>]*>)(<h3 id="${headingId}"[\\s\\S]*?)</div></div>`, "u");
      if (!record.test(html)) throw new Error(`The settlement record ${headingId} was not found.`);
      html = html.replace(record, `<section id="${fragmentId}"$1$2</div></section>`);
      db.prepare(`
        INSERT INTO fragments (id, book_id, source_heading_id, folio, position, link_target_id, raw_json)
        VALUES (?, ?, ?, ?, ?, ?, '{}')
      `).run(fragmentId, bookId, headingId, folio, fedosyevo.position + index, titleId);
    }

    const nameId = `${placeId}-0001`;
    const mentionId = `${fragmentId}-0001`;
    const sourceName = title.replace(/<[^>]+>/gu, "").trim().replace(/^(?:№ 230 )|,$/gu, "");
    addName.run(nameId, placeId, name);
    addMention.run(mentionId, placeId, fragmentId, sourceName);
    addState.run(nameId, placeId, nameId, type, mentionId);
    addContext.run(mentionId);
    addLandCategory.run(mentionId);
    addGeometry.run(placeId, longitude, latitude, `База «Белозерский уезд», NasPunkt, OBJECTID ${objectId} («${databaseName}»).`);
  }

  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?").run(html, bookId);
}
