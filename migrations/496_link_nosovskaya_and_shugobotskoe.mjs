const bookId = "0005";
const records = [
  {
    heading: "0005-0201-place-021", parent: "0005-0201", folio: "436об.",
    title: "Деревня Носовская, Насоновская тож", names: ["Носовская", "Насоновская"],
    type: "village", category: ["patriarchal", "Патриаршая"],
    citedAs: "деревне Носовской"
  },
  {
    heading: "0005-0202-place-022", parent: "0005-0202", folio: "464",
    title: "Село, что была деревня Шугобоцкое", names: ["Шугобоцкое"],
    type: "selo", formerType: "village", category: ["metropolitan", "Митрополичья"],
    citedAs: "селе в Шугоболе"
  }
];

export function up(db) {
  let { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  const reserveNumber = db.prepare(`
    INSERT INTO key_sequences (entity, parent_id, last_number) VALUES (?, ?, 1)
    ON CONFLICT (entity, parent_id) DO UPDATE SET last_number = last_number + 1 RETURNING last_number
  `);
  const reserve = (entity, parentId, width) => {
    const number = String(reserveNumber.get(entity, parentId).last_number);
    if (number.length > width) throw new Error("Identifier sequence exhausted for " + entity);
    return (parentId ? parentId + "-" : "") + number.padStart(width, "0");
  };
  const unitId = db.prepare("SELECT id FROM administrative_units WHERE kind = ? AND name = ?");
  const uezd = unitId.get("uezd", "Белозерский").id;
  const volost = unitId.get("volost", "Череповец").id;
  const stan = unitId.get("stan", "Надпорожский").id;
  const sourcePosition = db.prepare("SELECT position FROM fragments WHERE id = ?");
  const followingFragments = db.prepare(
    "SELECT id FROM fragments WHERE book_id = ? AND position >= ? ORDER BY position DESC"
  );
  const shift = db.prepare("UPDATE fragments SET position = position + 1 WHERE id = ?");
  const addPlace = db.prepare(
    "INSERT INTO places (id, name, name_origin, type_code, status_code) VALUES (?, ?, 'observed', ?, 'unknown')"
  );
  const addFragment = db.prepare(
    "INSERT INTO fragments (id, book_id, source_heading_id, folio, position, link_target_id, raw_json) " +
    "VALUES (?, ?, ?, ?, ?, ?, '{}')"
  );
  const addMention = db.prepare(
    "INSERT INTO mentions (id, place_id, fragment_id, source_name, match_reliability) VALUES (?, ?, ?, ?, 'exact')"
  );
  const addUnit = db.prepare(
    "INSERT INTO mention_administrative_units (mention_id, administrative_unit_id, context_key) VALUES (?, ?, ?)"
  );
  const addCategory = db.prepare(
    "INSERT INTO mention_land_categories (mention_id, position, code, label) VALUES (?, 0, ?, ?)"
  );
  const addName = db.prepare(
    "INSERT INTO place_names (id, place_id, name, language, name_kind) VALUES (?, ?, ?, 'ru', 'attested')"
  );
  const addState = db.prepare(`
    INSERT INTO place_name_states (
      id, place_id, place_name_id, type_code, source_mention_id, observed_year, display_period, assertion_kind, position
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const record of records) {
    const placeId = reserve("places", "", 5);
    const fragmentId = reserve("fragments", bookId, 4);
    const headingId = fragmentId + "-heading";
    const titleId = fragmentId + "-title";
    const mentionId = reserve("mentions", fragmentId, 4);
    const position = sourcePosition.get(record.parent).position + 1;
    for (const { id } of followingFragments.all(bookId, position)) shift.run(id);

    addPlace.run(placeId, record.names[0], record.type);
    addFragment.run(fragmentId, bookId, headingId, record.folio, position, titleId);
    addMention.run(mentionId, placeId, fragmentId, record.title);
    addUnit.run(mentionId, uezd, "uezd");
    addUnit.run(mentionId, volost, "volost");
    if (record.category[0] === "metropolitan") addUnit.run(mentionId, stan, "stan");
    addCategory.run(mentionId, ...record.category);
    for (const [index, name] of record.names.entries()) {
      const nameId = reserve("place_names", placeId, 4);
      addName.run(nameId, placeId, name);
      addState.run(reserve("place_name_states", placeId, 4), placeId, nameId, record.type, mentionId,
        "1626/27", "1626/27", "observed", index);
      if (record.formerType) {
        addState.run(reserve("place_name_states", placeId, 4), placeId, nameId, record.formerType, mentionId,
          null, "до 1626 г.", "inferred", index + record.names.length);
      }
    }

    const block = new RegExp(
      '(<div\\b[^>]*\\bclass="[^"]*\\bplace-record\\b[^"]*"[^>]*>)(<h[23]\\b[^>]*id="' +
      record.heading + '"[^>]*>[\\s\\S]*?</div>)</div>', "u"
    ).exec(html);
    if (!block || !block[0].includes(record.title)) throw new Error("Missing record " + record.heading);
    const section = block[1].replace("<div", '<section id="' + fragmentId + '"') +
      block[2].replace('<span class="place-title"', '<span id="' + titleId + '" class="place-title"') +
      "</section>";
    html = html.replace(block[0], () => section).replaceAll(record.heading + '"', headingId + '"');

    const inlineMention = '<span class="place-mention" data-astro-cid-zcak6nys>в ' + record.citedAs + "</span></span>";
    if (!html.includes(inlineMention)) throw new Error("Missing inline mention of " + record.names[0]);
    html = html.replace(inlineMention, () =>
      'в <a class="place-mention place-name" href="../../places/' + placeId + '/" target="_top">' +
      record.citedAs + "</a>"
    );
  }

  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?").run(html, bookId);
}
