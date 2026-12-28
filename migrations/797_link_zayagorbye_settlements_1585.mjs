const bookId = "0003";

const records = [
  ["Онтонова", "Дер. Онтонова, Есифская то же", "1507", "village", "Есифская"],
  ["Петютино", "Дер. Петютино", "1507", "village"],
  ["Покровская", "Дер. Покровская", "1507об.", "village"],
  ["Копань Меньшая", "Дер. Копань Меньшая", "1507об.", "village"],
  ["Копань Большая", "Дер. Копань Большая", "1507об.", "village"],
  ["Ванеева", "Дер. Ванеева", "1508", "village"],
  ["Долинская", "Дер. Долинская", "1508", "village"],
  ["Ирдоматка", "Дер. Ирдоматка", "1508", "village"],
  ["Телятево", "Дер. Телятево", "1508об.", "village"],
  ["Варгучино", "Дер. Варгучино", "1508об.", "village"],
  ["Кабачина", "деревня Кабачина", "1509", "village"],
  ["Васильево", "Дер. Васильево", "1509", "village"],
  ["Быкова", "Дер. Быкова", "1509об.", "village"],
  ["Домозерово", "Пустошь, что была деревня Домозерово", "1509об.", "pustosh"],
  ["Лобаново", "Пустошь, что была деревня Лобаново", "1509об.", "pustosh"],
  ["Микулинская", "Пустошь, что была деревня Микулинская", "1509об.", "pustosh"],
  ["Имяч", "Пустошь, что была деревня Имяч", "1510", "pustosh"],
  ["Отюнев Бор", "Пустошь Отюнев Бор", "1512об.", "pustosh"]
];

const inlineGroups = [
  {
    paragraphId: "zayagorbye-tsylinskoye-weir",
    opening: '<p class="record-prose"><span class="page-mark">(л. 1510об.)</span> И с тое Заягорбские волости',
    folio: "1510об.",
    references: [
      ["00336", "сельца Борисовского", "Сельцо Борисовское предположительно сопоставляется с селом Борисово на Шексне, записанным в Череповской волости в 1626/27 году."],
      ["00339", "сельцо Цылинское", "Сельцо Цылинское предположительно сопоставляется с деревней Цылинской на Шексне, записанной в Череповской волости в 1626/27 году."],
      ["00332", "деревне Баскаковы", "Деревня Баскаковы на Шексне предположительно сопоставляется с деревней Басковой, Баскаковой тож, записанной в Череповской волости в 1626/27 году."]
    ]
  },
  {
    paragraphId: "zayagorbye-metropolitan-weir",
    opening: '<p class="record-prose">Ез митрополич на реке на Шексне повыше реки Юга Большего',
    folio: "1512об.",
    references: [
      ["00339", "сельца Цылинского", "Сельцо Цылинское предположительно сопоставляется с деревней Цылинской на Шексне, записанной в Череповской волости в 1626/27 году."]
    ]
  }
];

const placeSpan = (label) => `<span class="place-mention">${label}</span>`;
const href = (placeId) => `../../places/${placeId}/`;
const scope = 'data-astro-cid-zcak6nys=""';

export function up(db) {
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  const heading = '<h1 id="zayagorbye-1585"';
  const start = html.lastIndexOf("<section", html.indexOf(heading));
  const end = html.indexOf("</section>", start);
  const nextContentsEntry = /<div\b[^>]*\bdata-contents-key="churovskaya"[^>]*>/gu;
  if (html.split(heading).length !== 2 || start < 0 || end < 0
    || [...html.matchAll(nextContentsEntry)].length !== 1) {
    throw new Error("Could not locate the Zayagorbye section and contents.");
  }
  const source = html.slice(start, end);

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
  const unitId = db.prepare("SELECT id FROM administrative_units WHERE kind = ? AND name = ?");
  const uezd = unitId.get("uezd", "Белозерский").id;
  const volost = unitId.get("volost", "Заягорбье").id;

  const entryCount = records.length + inlineGroups.reduce((count, group) => count + group.references.length, 0);
  const { position: churchPosition } = db.prepare(`
    SELECT fragments.position FROM church_sources
    JOIN fragments ON fragments.id = church_sources.fragment_id
    JOIN churches ON churches.id = church_sources.church_id
    WHERE fragments.book_id = ? AND churches.name = 'Церковь Иоанна Богослова'
  `).get(bookId);
  let position = churchPosition + 1;
  const following = db.prepare("SELECT id FROM fragments WHERE book_id = ? AND position >= ? ORDER BY position DESC");
  const shift = db.prepare("UPDATE fragments SET position = position + ? WHERE id = ?");
  for (const { id } of following.all(bookId, position)) shift.run(entryCount, id);

  const addPlace = db.prepare("INSERT INTO places (id, name, name_origin, type_code, status_code) VALUES (?, ?, 'observed', ?, 'unknown')");
  const addName = db.prepare("INSERT INTO place_names (id, place_id, name, name_kind) VALUES (?, ?, ?, 'attested')");
  const addNameState = db.prepare(`
    INSERT INTO place_name_states
      (id, place_id, place_name_id, type_code, source_mention_id, observed_year, display_period, assertion_kind, position)
    VALUES (?, ?, ?, ?, ?, '1585', '1585', 'observed', ?)
  `);
  const addFragment = db.prepare(`
    INSERT INTO fragments (id, book_id, source_heading_id, folio, position, raw_json)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  const addMention = db.prepare(`
    INSERT INTO mentions (id, place_id, fragment_id, source_name, match_reliability, match_reason)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  const addContext = db.prepare(`
    INSERT INTO mention_administrative_units (mention_id, administrative_unit_id, context_key, display_label)
    VALUES (?, ?, ?, ?)
  `);
  const addLand = db.prepare("INSERT INTO mention_land_categories (mention_id, position, code, label) VALUES (?, 0, ?, ?)");

  const register = ({ placeId, fragmentId, headingId, folio, label, details, reason, land }) => {
    const mentionId = reserveId("mentions", fragmentId);
    addFragment.run(fragmentId, bookId, headingId, folio, position++, JSON.stringify(details));
    addMention.run(mentionId, placeId, fragmentId, label, reason ? "probable" : "exact", reason ?? null);
    addContext.run(mentionId, uezd, "uezd", null);
    if (!details.administrative_context_partial) addContext.run(mentionId, volost, "volost", "Заягорбская волость");
    addLand.run(mentionId, ...land);
    return mentionId;
  };

  const contents = [];
  const handled = new Set();
  const section = source.replace(/<p class="record-prose">([\s\S]*?)<\/p>/gu, (paragraph, body) => {
    const record = records.find(([, label]) => body.includes(placeSpan(label)));
    if (record) {
      const [name, label, folio, type, variant] = record;
      if (handled.has(label)) throw new Error(`Repeated settlement record: ${label}.`);
      handled.add(label);
      const [prefix, tail] = body.split(placeSpan(label));
      const boundary = /^([^.,:]*)([.,:]) (.+)$/su.exec(tail);
      if (!boundary) throw new Error(`Could not split the heading of ${label}.`);
      const [, suffix, punctuation, prose] = boundary;
      const lead = prefix.replace(/^<span class="page-mark">.*?<\/span> /u, "");
      const folioMark = prefix.slice(0, prefix.length - lead.length);
      const title = lead + label + suffix;
      const placeId = reserveId("places", "", 5);
      const fragmentId = reserveId("fragments", bookId);
      const headingId = `${fragmentId}-heading`;
      const land = name === "Отюнев Бор" ? ["church", "Церковная"] : ["palace", "Дворцовая"];
      addPlace.run(placeId, name, type);
      const mentionId = register({
        placeId, fragmentId, headingId, folio, label: title,
        details: { source_punctuation_override: punctuation }, land
      });
      for (const [index, historicalName] of [name, variant].filter(Boolean).entries()) {
        const nameId = reserveId("place_names", placeId);
        addName.run(nameId, placeId, historicalName);
        addNameState.run(reserveId("place_name_states", placeId), placeId, nameId, type, mentionId, index);
      }

      const recordClass = type === "village" ? "village-record" : "land-record";
      const description = `<p class="record-prose" ${scope}>${prose}</p>`;
      const lines = type === "village" ? `<div class="village-lines" ${scope}>${description}</div>` : description;
      contents.push(`<div class="contents-entry contents-level-3" data-contents-entry="" data-contents-key="${headingId}" data-contents-level="3" ${scope}><a class="contents-link" href="#${headingId}" ${scope}>${title}</a></div>`);
      return `<section class="${recordClass} place-record" id="${fragmentId}" ${scope}>${folioMark}<h3 class="place-heading" id="${headingId}" ${scope}><a class="place-title-link" href="${href(placeId)}" ${scope}>${title}</a><span class="heading-comma" ${scope}>${punctuation}</span></h3>${lines}</section>`;
    }

    const group = inlineGroups.find(({ opening }) => paragraph.startsWith(opening));
    if (!group) return paragraph;
    handled.add(group.paragraphId);
    let updated = paragraph.replace("<p ", `<p id="${group.paragraphId}" `);
    for (const [placeId, label, reason] of group.references) {
      if (updated.split(placeSpan(label)).length !== 2) throw new Error(`Expected one reference to ${label}.`);
      const fragmentId = reserveId("fragments", bookId);
      register({
        placeId, fragmentId, headingId: fragmentId, folio: group.folio, label, reason,
        details: {
          inline_place_mention: true,
          source_context_paragraph_id: group.paragraphId,
          source_context_paragraph_only: true,
          administrative_context_partial: true
        },
        land: ["landowner", "Помещичья"]
      });
      updated = updated.replace(placeSpan(label),
        `<a id="${fragmentId}" class="place-mention place-name" href="${href(placeId)}" target="_top" title="${reason}">${label}</a>`);
    }
    return updated;
  });
  if (handled.size !== records.length + inlineGroups.length) throw new Error("Some Zayagorbye records were not formatted.");

  const updated = (html.slice(0, start) + section + html.slice(end))
    .replace(nextContentsEntry, (tag) => contents.join("") + tag);
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?").run(updated, bookId);
}
