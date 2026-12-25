// Settlement headings in the additions on folios 431–444, 456 verso–466 and 659 verso–663 verso.
// The optional number is an OBJECTID in the source NasPunkt table.
const groups = [
  ["0201", "patriarchal", "Патриаршая", `001|Воскресенский монастырь|monastery
004|Двор Матурина|village
009|Ильинское|selo|148
010|Милятино|village|288
011|Борок Решьной|village|150
012|Борок Кузнецов|village
013|Ескина|pustosh
014|Климовская|pustosh
015|Остинская|pustosh|152
016|Сермолт|village|287
017|Дьяконская|village|265
018|Останово|pustosh|266
019|Солманская|village|91
020|Семенково|village
022|Паздирили|village|153
023|Микитинская|village|110
024|Жиделева|pustosh
025|Дальнея|pustosh
027|Горка|pustosh|155
029|Шубацкое Малое|village|157
030|Внукова|pustosh
031|Обухово|pustosh|158
032|Кичина|pustosh|159
033|Шубацкое Болшое|village|267
034|Новцо|pustosh|285
035|Данское|village|268
036|Короблево|pustosh|286
037|Ладыгина|village|270
038|Еремеева|village|269
039|Слобеева|village|272
040|Денисово|village
041|Губнина|village|303
042|Курцова|village|273
043|Оскенова|pustosh|274
044|Нефедьева|village|275
045|Лихачевская|village
046|Михайлова|village|276
047|Гришинская|village
048|Горка Честикова|village|277
050|Олексина|village|279
051|Новоселки|village|280
052|Подоль|village|281
053|Кроминская|village|282
054|Маслова|pustosh|283
055|Чюди|pogost|284
056|Боран|pustosh`],
  ["0202", "metropolitan", "Митрополичья", `001|Богородицкое|selo|304
002|Горка|village|119
003|Панкино|village|305
004|Фроловская|village
005|Бескова|village
006|Другая Фроловская|village|321
007|Угол|village|307
011|Починок|pustosh|310
012|Радки|pustosh
014|Пята|pustosh|332
015|Анисимова|pustosh
016|Емишево|pustosh|312
017|Коромольница|village|313
018|Лемья|pustosh|314
019|Волкова|pustosh|315
020|Круглой Бор|pustosh|316
021|Ганина|village|317
023|Шогубоцкое под погостом|village|319
025|Потребинья|pustosh|302
026|Трушнева|pustosh|301`],
  ["0203", "monastery", "Монастырская", `heading|Воронина пустыня|monastery|347
002|Холм|pustosh|344
003|Костин|pustosh|346
004|Дор|pustosh|345
005|Толсник|pustosh
006|Заозерье|pustosh|343
007|Глупое|pustosh
008|Плоское|pustosh
009|Поддубка|pustosh
010|Сосновская|pustosh|341
011|Горка|pustosh|339
012|Воробьево|pustosh`]
];

const locationNotes = new Map([
  [119, "Предположительное соответствие. Совпадают название и владелец, но в NasPunkt указан лист 151об., а в книге запись находится на л. 457об."],
  [303, "Предположительное соответствие деревни Губниной деревне Гульбине. Совпадают владелец и расположение среди соседних деревень вотчины, но в NasPunkt указан другой лист."],
  [321, "Предположительное соответствие второй Фроловской. В NasPunkt запись относится к вотчине ростовского митрополита на л. 459, где описана вторая из двух одноимённых деревень."],
  [324, "В NasPunkt указана подмонастырская слободка той же патриаршей вотчины, но номер листа отличается от книги."]
]);

const inlineRecords = [
  ["двор монастырский становой", "Монастырский становой двор", "dvor", "patriarchal", "Патриаршая"],
  ["манастырской дворец коровей и конюшенной один", "Монастырский коровий и конюшенный двор", "dvor", "monastery", "Монастырская", 342],
  ["Южарской деревни", "Южарская", "village"]
];

// Coordinates transformed from the personal geodatabase with Pulkovo_1942_To_WGS_1984_20.
const points = new Map(`91|37.949568|59.177184|Солманское
110|37.9157|59.169557|Никитино
119|37.847077|59.129657|Горка
148|37.967443|59.064358|Ильинское
150|37.955042|59.118806|Борок
152|37.931792|59.142617|Остинское
153|37.90163|59.177422|Поздерино
155|37.949997|59.18421|Горка
157|37.895511|59.165599|Малое Шубацкое
158|37.896262|59.147158|Обухово
159|37.880475|59.127468|Питино
265|37.965136|59.152815|Яконское
266|37.958264|59.163258|Антоново
267|37.895313|59.162297|Шубацкое Большое
268|37.870168|59.162445|Данское
269|37.653983|59.255156|Еремеево
270|37.714491|59.242147|Ладыгино
272|37.671701|59.249615|Слабеево
273|37.705024|59.251322|Курцево
274|37.697448|59.247396|Аксеново
275|37.711274|59.25336|Нефедово
276|37.665454|59.258343|Михайлово
277|37.685813|59.264338|
279|37.677881|59.280826|Алексино
280|37.661751|59.281831|Новоселки
281|37.661418|59.26908|Подол
282|37.654155|59.26438|Кроминская
283|37.674572|59.286615|Маслово
284|37.679825|59.270416|Чуды
285|37.876111|59.158133|Новец
286|37.715516|59.232491|Кораблево
287|37.952035|59.143246|Серово
288|37.936635|59.068341|пустошь Малятина
301|37.699281|59.263836|Трушнево
302|37.707807|59.257009|Подребиньево
303|37.701177|59.258112|пустошь Гульбино
304|37.864906|59.126063|Богородское
305|37.856648|59.132242|Панькино
307|37.833387|59.135351|Углы
310|37.813398|59.157562|Починок
312|37.65521|59.215602|Ямышево
313|37.667567|59.199653|Карманица
314|37.671971|59.214415|Лемья
315|37.650098|59.226316|Волково
316|37.789517|59.143259|Круглой Бор
317|37.700054|59.236124|Ганино
319|37.709119|59.229708|под погостом Шогубоцкое [Шугобоцкое]
321|37.874602|59.123099|Фроловское
324|37.927352|59.118493|Подмонастырская слободка
332|37.807666|59.107484|пустошь Пята на реке на Шексне
339|38.023706|59.032784|Горка
341|38.043864|59.039795|Сосновка
342|38.020817|59.029928|Подмонастырская Слоботка
343|38.098059|59.038168|Озеро
344|38.011309|59.034014|пустошь что был починок Холм
345|38.000504|59.035357|пустошь что был починок Дор
346|38.006133|59.034332|пустошь, что был починок Костин
347|38.017847|59.028652|монастырь Воронина Пустыня`.split("\n").map(row => {
  const [id, longitude, latitude, name] = row.split("|");
  return [Number(id), { longitude: Number(longitude), latitude: Number(latitude), name }];
}));

const pageMarks = /<span\b[^>]*\bclass="[^"]*\bpage-mark\b[^"]*"[^>]*>\(л\.\s*([^)]+)\)<\/span>/gu;
const cleanHeading = (heading) => heading.replace(pageMarks, "").replace(/<[^>]+>/gu, "")
  .replace(/\s+/gu, " ").trim().replace(/[,.]$/u, "");

export function up(db) {
  const bookId = "0005";
  const original = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId)?.html;
  if (!original) throw new Error("The 1626/27 book document was not found.");
  let html = original;
  db.exec(`
    INSERT INTO place_types (code, label) VALUES ('monastery', 'Монастырь'), ('dvor', 'Двор')
    ON CONFLICT (code) DO NOTHING;
  `);

  const existing = db.prepare("SELECT id, source_heading_id FROM fragments WHERE book_id = ?").all(bookId)
    .map(row => ({ ...row, offset: original.indexOf(`id="${row.source_heading_id}"`) }))
    .filter(row => row.offset >= 0)
    .sort((a, b) => a.offset - b.offset);
  const reserveNumber = db.prepare(`
    UPDATE key_sequences SET last_number = last_number + 1
    WHERE entity = ? AND parent_id = ? RETURNING last_number
  `);
  const raiseSequence = db.prepare("UPDATE key_sequences SET last_number = MAX(last_number, ?) WHERE entity = ? AND parent_id = ?");
  raiseSequence.run(db.prepare("SELECT MAX(CAST(id AS INTEGER)) AS number FROM places").get().number, "places", "");
  raiseSequence.run(db.prepare("SELECT MAX(CAST(SUBSTR(id, 6) AS INTEGER)) AS number FROM fragments WHERE book_id = ?").get(bookId).number, "fragments", bookId);
  const placeNumber = () => String(reserveNumber.get("places", "").last_number).padStart(5, "0");
  const fragmentNumber = () => `${bookId}-${String(reserveNumber.get("fragments", bookId).last_number).padStart(4, "0")}`;

  const addFragment = db.prepare(`
    INSERT INTO fragments (id, book_id, source_heading_id, folio, position, link_target_id, raw_json)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  const getPosition = db.prepare("SELECT position FROM fragments WHERE id = ?");
  const following = db.prepare("SELECT id FROM fragments WHERE book_id = ? AND position >= ? ORDER BY position DESC");
  const shift = db.prepare("UPDATE fragments SET position = position + 1 WHERE id = ?");
  const lastPosition = db.prepare("SELECT MAX(position) AS position FROM fragments WHERE book_id = ?");
  const folios = [...original.matchAll(pageMarks)];
  const folioAt = (offset) => folios.findLast(mark => mark.index < offset)?.[1].replace(/\s+(об\.)$/iu, "$1");
  const insertFragment = (fragmentId, headingId, folio, offset, titleId, data = {}) => {
    const next = existing.find(row => row.offset > offset);
    const position = next ? getPosition.get(next.id).position : lastPosition.get(bookId).position + 1;
    for (const { id } of following.all(bookId, position)) shift.run(id);
    addFragment.run(fragmentId, bookId, headingId, folio, position, titleId, JSON.stringify(data));
  };

  const addPlace = db.prepare("INSERT INTO places (id, name, name_origin, type_code, status_code) VALUES (?, ?, 'observed', ?, 'unknown')");
  const addName = db.prepare("INSERT INTO place_names (id, place_id, name, language, name_kind) VALUES (?, ?, ?, 'ru', 'attested')");
  const addMention = db.prepare("INSERT INTO mentions (id, place_id, fragment_id, source_name, match_reliability) VALUES (?, ?, ?, ?, 'exact')");
  const addState = db.prepare(`
    INSERT INTO place_name_states
      (id, place_id, place_name_id, type_code, source_mention_id, observed_year, display_period, assertion_kind, position)
    VALUES (?, ?, ?, ?, ?, '1626/27', '1626/27', 'observed', 0)
  `);
  const addContext = db.prepare(`
    INSERT INTO mention_administrative_units (mention_id, administrative_unit_id, context_key)
    SELECT ?, administrative_unit_id, context_key FROM mention_administrative_units WHERE mention_id = '0005-0335-0001'
  `);
  const addCategory = db.prepare("INSERT INTO mention_land_categories (mention_id, position, code, label) VALUES (?, 0, ?, ?)");
  const addGeometry = db.prepare("INSERT INTO place_geometries (place_id, longitude, latitude, location_note) VALUES (?, ?, ?, ?)");
  const setCoordinates = (placeId, objectId) => {
    const point = points.get(objectId);
    if (!point) throw new Error(`Missing coordinates for NasPunkt OBJECTID ${objectId}.`);
    const note = `База «Белозерский уезд», NasPunkt, OBJECTID ${objectId} («${point.name}»).`;
    addGeometry.run(placeId, point.longitude, point.latitude, [note, locationNotes.get(objectId)].filter(Boolean).join(" "));
  };
  const createCard = (placeId, fragmentId, name, type, sourceName, category, label, objectId) => {
    const nameId = `${placeId}-0001`;
    const mentionId = `${fragmentId}-0001`;
    addPlace.run(placeId, name, type);
    addName.run(nameId, placeId, name);
    addMention.run(mentionId, placeId, fragmentId, sourceName);
    addState.run(nameId, placeId, nameId, type, mentionId);
    addContext.run(mentionId);
    if (category) addCategory.run(mentionId, category, label);
    if (objectId) setCoordinates(placeId, objectId);
  };

  const placeByHeading = new Map();
  const fragmentByHeading = new Map();
  for (const [group, category, label, data] of groups) {
    for (const row of data.split("\n")) {
      const [suffix, name, type, point] = row.split("|");
      const headingId = `0005-${group}-${suffix === "heading" ? suffix : `place-${suffix}`}`;
      const heading = new RegExp(`<h[123] id="${headingId}"[^>]*>[\\s\\S]*?</h[123]>`, "u");
      const source = heading.exec(original);
      if (!source) throw new Error(`Missing settlement heading ${headingId}.`);
      const folio = folioAt(source.index + source[0].length);
      const placeId = placeNumber();
      const monastery = headingId === "0005-0203-heading";
      const fragmentId = monastery ? "0005-0203" : fragmentNumber();
      const titleId = `${fragmentId}-title`;
      if (monastery) {
        html = html.replace(heading, `<h1 id="${headingId}" class="heading-with-prose primary-section-heading" data-astro-cid-zcak6nys><span id="${titleId}" class="place-title">Монастырь Воронина пустыня</span>,</h1>`);
        db.prepare("UPDATE fragments SET link_target_id = ?, raw_json = ? WHERE id = ?")
          .run(titleId, '{"exclude_nested_sections":true}', fragmentId);
      } else {
        html = html.replace(heading, match => match.replace('<span class="place-title"', `<span id="${titleId}" class="place-title"`));
        if (!html.includes(`id="${titleId}"`)) throw new Error(`Missing settlement title in ${headingId}.`);
        html = wrapSettlement(html, headingId, fragmentId);
        const options = headingId === "0005-0201-place-004" ? { include_following_class: "record-prose" } : {};
        insertFragment(fragmentId, headingId, folio, source.index, titleId, options);
      }
      const land = headingId === "0005-0201-place-053" ? ["monastery", "Монастырская"]
        : headingId === "0005-0201-place-055" ? [] : [category, label];
      createCard(placeId, fragmentId, name, type, cleanHeading(source[0]), land[0], land[1], Number(point));
      placeByHeading.set(headingId, placeId);
      fragmentByHeading.set(headingId, fragmentId);
    }
  }

  for (const [source, name, type, category, label, point] of inlineRecords) {
    const offset = original.indexOf(source);
    if (offset < 0 || offset !== original.lastIndexOf(source)) throw new Error(`Expected one mention of ${source}.`);
    const placeId = placeNumber();
    const fragmentId = fragmentNumber();
    insertFragment(fragmentId, fragmentId, folioAt(offset), offset, null, { inline_place_mention: true });
    html = html.replace(source, inlineLink(placeId, source, fragmentId));
    createCard(placeId, fragmentId, name, type, source, category, label, point);
  }

  for (const [source, placeId] of [
    ["Подрушневою", placeByHeading.get("0005-0202-place-026")],
    ["Подребинною", placeByHeading.get("0005-0202-place-025")],
    ["Середнему", "00408"],
    ["Сероднему", "00408"]
  ]) {
    if (!html.includes(source)) throw new Error(`Missing inline reference ${source}.`);
    html = html.replace(source, inlineLink(placeId, source));
  }

  const updateChurchSource = db.prepare("UPDATE church_sources SET fragment_id = ? WHERE church_id = ? AND fragment_id = ?");
  const updateChurchLocation = db.prepare("UPDATE churches SET location_place_id = ? WHERE id = ?");
  for (const [churchId, oldFragment, headingId] of [
    ["011", "0005-0201", "0005-0201-place-001"],
    ["012", "0005-0201", "0005-0201-place-001"],
    ["013", "0005-0202", "0005-0202-place-001"]
  ]) {
    updateChurchSource.run(fragmentByHeading.get(headingId), churchId, oldFragment);
    updateChurchLocation.run(placeByHeading.get(headingId), churchId);
  }
  setCoordinates("00411", 324);
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?").run(html, bookId);
}

function inlineLink(placeId, text, id) {
  const anchor = id ? ` id="${id}"` : "";
  return `<a${anchor} class="place-mention place-name" href="../../places/${placeId}/" target="_top">${text}</a>`;
}

function wrapSettlement(html, headingId, fragmentId) {
  const headingOffset = html.indexOf(`id="${headingId}"`);
  const start = html.lastIndexOf("<div", headingOffset);
  const openingEnd = html.indexOf(">", start);
  const opening = html.slice(start, openingEnd + 1);
  if (!/^<div class="(?:village|land)-record place-record\b/u.test(opening)) {
    throw new Error(`Missing settlement record around ${headingId}.`);
  }

  const innerSection = '<section class="record inline-place-source">';
  if (html.startsWith(innerSection, openingEnd + 1)) {
    const start = openingEnd + 1;
    return html.slice(0, start) + `<section id="${fragmentId}" class="record inline-place-source">` + html.slice(start + innerSection.length);
  }

  const divs = /<div\b[^>]*>|<\/div>/gu;
  divs.lastIndex = openingEnd + 1;
  let depth = 1;
  for (let tag = divs.exec(html); tag; tag = divs.exec(html)) {
    depth += tag[0] === "</div>" ? -1 : 1;
    if (depth !== 0) continue;
    return html.slice(0, start) + opening.replace("<div", `<section id="${fragmentId}"`)
      + html.slice(openingEnd + 1, tag.index) + "</section>" + html.slice(divs.lastIndex);
  }
  throw new Error(`Unclosed settlement record ${headingId}.`);
}
