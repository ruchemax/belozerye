const bookId = "0005";

// Source order matters for both the numeric fragments and the reading order.
const records = [
  { after: "0005-0310", folio: "173", title: "Пустошь Князчина Болшая", names: ["Князчина Болшая"], type: "pustosh", estate: "landowner" },
  { after: "0005-0319", heading: "0005-0201-place-026", folio: "437об.", title: "Деревня Большой Двор", names: ["Большой Двор"], estate: "patriarchal", cites: ["деревне в Болшом Дворе"] },
  { heading: "0005-0201-place-028", folio: "438", title: "Деревня Шелаева", names: ["Шелаева"], estate: "patriarchal", cites: ["деревне Шелаеве"] },
  { folio: "440", title: "Деревня Лопухино на ручью", names: ["Лопухино"], estate: "patriarchal", cites: ["Лопухино"] },
  { heading: "0005-0201-place-049", folio: "441об.", title: "Деревня Погорелка на ручью на Казимере", names: ["Погорелка"], estate: "patriarchal", cites: ["Погорелки"] },
  { after: "0005-0202", heading: "0005-0202-place-008", folio: "460", title: "Деревня Жадилово в Залесье", names: ["Жадилово"], estate: "metropolitan",
    cites: ["Жидиховы"], note: "Предположительное соответствие. В обеих записях назван Мишка Данилов в митрополичьей вотчине." },
  { heading: "0005-0202-place-009", folio: "460об.", title: "Деревня Сандалова", names: ["Сандалова"], estate: "metropolitan", cites: ["деревню Сандолову"] },
  { heading: "0005-0202-place-010", folio: "460об.", title: "Деревня Плоское", names: ["Плоское"], estate: "metropolitan", cites: ["Плоские"] },
  { heading: "0005-0202-place-013", folio: "462", title: "Деревня Пронина Горка", names: ["Пронина Горка"], estate: "metropolitan", cites: ["из Пронины Горки"] },
  { after: "0005-0320", heading: "0005-0202-place-024", folio: "464об.", title: "Деревня Лаптева", names: ["Лаптева"], estate: "metropolitan",
    cites: ["деревню Лаптева"], note: "Предположительное соответствие. В книге есть одноимённая деревня в Череповской волости." },
  { after: "0005-0203", heading: "0005-0203-place-001", folio: "660об.", title: "Да к монастырю деревня Рослино, Серевник тож",
    names: ["Рослино", "Серевник"], estate: "monastery", cites: ["починку Середнику", "починку Середнему"] },
  { folio: "663", title: "к починку к Подсосенному", names: ["Подсосенный"], type: "pochinok", estate: "palace", cites: ["к Подсосенному", "Подсосенному"] }
];

const categoryLabels = {
  landowner: "Помещичья", patriarchal: "Патриаршая", metropolitan: "Митрополичья",
  monastery: "Монастырская", palace: "Дворцовая"
};

const writtenPlaceName = (text) => '<span class="place-mention" data-astro-cid-zcak6nys>' + text + "</span>";

function addInlineLink(html, text, placeId, { anchor = "", note = "" } = {}) {
  const markup = writtenPlaceName(text);
  if (html.split(markup).length !== 2) throw new Error("Expected one inline reference: " + text);
  const preposition = /^(из|к|в) /u.exec(text)?.[0] ?? "";
  const id = anchor ? ' id="' + anchor + '"' : "";
  const title = note ? ' title="' + note + '"' : "";
  const replacement = preposition + '<a' + id + ' class="place-mention place-name" href="../../places/' +
    placeId + '/" target="_top"' + title + ">" + text.slice(preposition.length) + "</a>";
  const start = html.indexOf(markup);
  const end = start + markup.length;
  // Some inline mentions have an extra closing span in the transcription markup.
  const next = html.startsWith("</span>", end) ? end + "</span>".length : end;
  return html.slice(0, start) + replacement + html.slice(next);
}

function addSourceSection(html, record, fragmentId, titleId) {
  const heading = record.heading;
  const block = new RegExp(
    '(<div\\b[^>]*\\bclass="[^"]*\\bplace-record\\b[^"]*"[^>]*>)(<h[23]\\b[^>]*id="' +
    heading + '"[^>]*>[\\s\\S]*?</div>)</div>', "u"
  ).exec(html);
  if (!block) throw new Error("Missing source section " + heading);
  const section = block[1].replace("<div", '<section id="' + fragmentId + '"') +
    block[2].replace('<span class="place-title"', '<span id="' + titleId + '" class="place-title"') + "</section>";
  return html.replace(block[0], () => section).replaceAll(heading + '"', fragmentId + '-heading"');
}

function wrapInlineSource(html, anchor) {
  const at = html.indexOf('id="' + anchor + '"');
  const start = html.lastIndexOf("<p", at);
  const end = html.indexOf("</p>", at) + "</p>".length;
  if (at < 0 || start < 0 || end < at) throw new Error("Missing paragraph for " + anchor);
  return html.slice(0, start) + '<section class="record inline-place-source">' +
    html.slice(start, end) + "</section>" + html.slice(end);
}

export function up(db) {
  let { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  const reserveNumber = db.prepare(
    "INSERT INTO key_sequences (entity, parent_id, last_number) VALUES (?, ?, 1) " +
    "ON CONFLICT (entity, parent_id) DO UPDATE SET last_number = last_number + 1 RETURNING last_number"
  );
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
  const following = db.prepare("SELECT id FROM fragments WHERE book_id = ? AND position >= ? ORDER BY position DESC");
  const shift = db.prepare("UPDATE fragments SET position = position + 1 WHERE id = ?");
  const addPlace = db.prepare("INSERT INTO places VALUES (?, ?, 'observed', ?, 'unknown')");
  const addFragment = db.prepare(
    "INSERT INTO fragments (id, book_id, source_heading_id, folio, position, link_target_id, raw_json) " +
    "VALUES (?, ?, ?, ?, ?, ?, ?)"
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
  const addState = db.prepare(
    "INSERT INTO place_name_states (id, place_id, place_name_id, type_code, source_mention_id, " +
    "observed_year, display_period, assertion_kind, position) VALUES (?, ?, ?, ?, ?, '1626/27', '1626/27', 'observed', ?)"
  );
  const getOwner = db.prepare("SELECT id FROM land_owners WHERE name = ?");
  const addOwner = db.prepare("INSERT INTO land_owners (id, name) VALUES (?, ?)");
  const linkOwner = db.prepare(
    "INSERT INTO mention_land_category_owners (mention_id, land_category_position, land_owner_id, position) VALUES (?, 0, ?, 0)"
  );

  let previous;
  for (const record of records) {
    const placeId = reserve("places", "", 5);
    const fragmentId = reserve("fragments", bookId, 4);
    const mentionId = reserve("mentions", fragmentId, 4);
    const type = record.type ?? "village";
    const position = sourcePosition.get(record.after ?? previous).position + 1;
    const inline = !record.heading;
    const partialContext = ["monastery", "palace"].includes(record.estate);
    const headingId = inline ? fragmentId : fragmentId + "-heading";
    const titleId = inline ? null : fragmentId + "-title";
    const settings = { inline_place_mention: inline, administrative_context_partial: partialContext };
    for (const { id } of following.all(bookId, position)) shift.run(id);

    addPlace.run(placeId, record.names[0], type);
    addFragment.run(fragmentId, bookId, headingId, record.folio, position, titleId, JSON.stringify(settings));
    addMention.run(mentionId, placeId, fragmentId, record.title);
    addUnit.run(mentionId, uezd, "uezd");
    if (!partialContext) addUnit.run(mentionId, volost, "volost");
    if (record.estate === "metropolitan") addUnit.run(mentionId, stan, "stan");
    addCategory.run(mentionId, record.estate, categoryLabels[record.estate]);
    if (record.estate === "monastery") {
      const name = "Монастырь Воронина пустыня";
      let ownerId = getOwner.get(name)?.id;
      if (!ownerId) {
        ownerId = reserve("land_owners", "", 4);
        addOwner.run(ownerId, name);
      }
      linkOwner.run(mentionId, ownerId);
    }
    for (const [index, name] of record.names.entries()) {
      const nameId = reserve("place_names", placeId, 4);
      addName.run(nameId, placeId, name);
      addState.run(reserve("place_name_states", placeId, 4), placeId, nameId, type, mentionId, index);
    }

    if (!inline) html = addSourceSection(html, record, fragmentId, titleId);
    const cites = record.cites ?? [record.title];
    for (const [index, cite] of cites.entries()) {
      html = addInlineLink(html, cite, placeId, {
        anchor: inline && index === 0 ? fragmentId : "",
        note: record.note
      });
    }
    if (inline) html = wrapInlineSource(html, fragmentId);
    previous = fragmentId;
  }

  for (const [text, name, bookFragment] of [
    ["Борисове", "Борисово", "0005-0251"],
    ["деревни Баскаковы", "Баскова", "0005-0247"],
    ["деревни Шугободи", "Шугобоцкое", "0005-0320"]
  ]) {
    const place = db.prepare(
      "SELECT places.id FROM places JOIN mentions ON mentions.place_id = places.id WHERE places.name = ? AND mentions.fragment_id = ?"
    ).get(name, bookFragment);
    if (!place) throw new Error("Missing existing card for " + text);
    html = addInlineLink(html, text, place.id);
  }

  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?").run(html, bookId);
}
