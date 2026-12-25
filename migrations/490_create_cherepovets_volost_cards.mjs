// Entries follow the order of the settlement headings on folios 149–174 verso.
// A numeric value is an OBJECTID in the local NasPunkt table. An equals sign
// points to the earlier source record of the same settlement.
// The two Bukino entries (94–95) match OBJECTIDs 140 and 299 as a pair.
// The database gives the same owner and folio for both, so neither point is assigned.
const entries = `Урывково|v|239
Макарьино|v|240
Паршино|p|256
Пулово|p|124
Ившино|p
Деревятин|p|122
Дорогин|p|123
Рожественская|p|120
Кононовская|v|117
Негодяево|v|255
Фроловская|v|118
Киргацы|v|250
Горка|p|334
Медвежей Бор|p|251
Алексеевская|v|80
Захарьевская|v|262
Курилова|v|81
Парфенова|v|82
Осюнинская|p
Белково|p
Губинская|p
Климовская|v|112
Федоровское|p|83
Старина/Петроклинская|p|84
Микитинская|p|85
Петракова|p|121
Дураково|s|333
Коровинское/Маленкинское|s|86
Парфеновы Горы|v|=18
Заякошье|p|87
Веретея|p|88
Давыдовская|p|125
Лукинская|p|241
Афонинская|p|89
Дураково|s|=27
Гритино Болшое|v|242
Гритино Меншое|v|243
Никольское|s|132
Раменье|p|244
Бурлукин|p
Москва|p
Воробьев|p|297
Баскова/Баскакова|v|126
Вартувская|v|350
Ванютино|p|245
Шевырево|p
Борисово|s|133
Лапач|v|127
Якунино|v
Цылинская|v|134
Кутузов|p
Федякино|p
Горка|p
Новоселки|v|128
Юрьева|v|131
Федюнино|p
Полуева|v|129
Цыкова|v|130
Болсуново|p|296
Пурлево|p
Югин|p
Кавилское/Калинское|p|94
Войново|p|90
Солмановское|p|246
Хорошее|p|93
Ивашево|p|114
Шихово|p|113
Тулга|p|107
Лашукова|p|254
Никольское|s|=38
Цыкова|p|=58
Москвина|p|293
Юдина|p|=61
Дементьева|v|135
Киргады|v|=12
Путробой|p
Янголова|p|260
Левонтьева|v|116
Пустыня|v|292
Сергеевская|p|247
Шакшино|v|259
Климово|p
Воронина|v|115
Шепелева|p|258
Якушева|p|257
Киселево|v|136
Датогина|v|138
Карлуш Семенов|p|298
Карпуш Пупулин|p|137
Лустина? Гора|p
Коштовское|p|139
Загорье|p
Прислон|p|253
Букино|p
Букино|p
Аврамьево|p|249
Тапсама|v|141
Бусовская/Бутковская|v|294
Болота|p
Федоровское|p|=23
Нокшишлеев|v|261
Хорошей|p
Семеновская|v|142
Ивачева|p|109
Фрязиново|p
Князчина Малая|p
Хлюстово|p|300
Лодыгино|p|291
Новоселки|v|=54
Мокроусово|p|289
Лапаткино|p
Лошакова|p|=69
Качалки|p
Рожественская|p|=8`.split("\n").map((row) => row.split("|"));

// NasPunkt point geometries transformed from Pulkovo 1942 / Gauss-Kruger zone 7N.
const locations = new Map(`239|38.005280|59.112135|Урывково
240|37.971725|59.117950|Макарьино
256|37.993101|59.108133|пожня Паршинская
124|38.079966|59.099084|Пулово
122|38.081891|59.065237|Деревягино
123|38.106729|59.056960|Доронино
120|37.886082|59.119373|Рождественское
117|37.852186|59.168151|Кононово
255|37.923467|59.101305|пустошь Негодяйка
118|37.886357|59.118547|Фроловское
250|37.818562|59.178606|пустошь Киргода
334|37.917748|59.105869|Горка
251|37.767656|59.156719|пустошь Медвежей Бор
80|37.867597|59.215845|Малечкино (Алексеевское)
262|37.844802|59.186820|Большое Сельцо (Захарьевское)
81|37.872780|59.220633|Курилово
82|37.859870|59.253582|Парфёново (Парфёновы Горы)
112|37.810027|59.250203|Климово
83|37.835364|59.204973|Фёдорово
84|37.811007|59.257596|Старина (Старина Петроклинская)
85|37.887427|59.228230|Никитино
121|38.020996|59.064366|Петраково (Янголово)
333|37.839149|59.185900|Мал. Сельца
86|37.861789|59.205183|Малечкино (Коровинское)
87|37.903965|59.215890|Заякошье
88|37.800690|59.162760|Веретье
125|37.770905|59.112851|Давыдова
241|37.782333|59.171462|Лукин Бор (Кононовский Бор)
89|37.838762|59.223179|Афонино
242|37.923482|59.069968|усадьба Гришино (Лужки)
243|37.909142|59.078039|Новое Гритино
132|37.906177|59.118497|Никольское (Ямская слобода)
244|37.923136|59.084628|Рамешка
297|37.955529|59.047160|пустошь Воробьева
126|38.033559|59.085981|Баскаково
350|38.066889|59.104215|пустошь Вартовское
245|38.111600|59.066696|Ваньгино
133|38.049537|59.104008|Борисово
127|38.054200|59.083806|Лапач
134|38.079674|59.100482|Цылинское
128|37.945431|59.062717|Новосела
131|38.019236|59.084530|Юрьевец
129|37.930465|59.063450|Полуево
130|38.023019|59.092282|Цыково
296|38.161551|59.074837|пожня Болсуновская
94|37.920441|59.196143|Калинское (Кавилское)
90|37.942262|59.208763|Войново
246|37.950476|59.181401|Малое Солманское
93|37.767409|59.275615|Хороший
114|37.884291|59.236194|Ившево
113|37.917457|59.206577|Альмашиха (Шихово)
107|37.953261|59.222660|Тюньга
254|37.821847|59.222141|пустошь Лашуково
293|37.973914|59.043112|пустошь Григорова и Москвина
135|37.891262|59.216041|Дементьево
260|38.017782|59.064559|Янголово
116|37.845198|59.251472|Леонтьево
292|38.065656|59.032632|пустошь Пустыня
247|38.045203|59.051124|Сергеево
259|37.758790|59.234333|пустошь Шапкино
115|37.814411|59.238618|Воронино
258|37.803535|59.237463|пустошь Шепелево
257|37.788010|59.234055|пустошь Якушево
136|37.823594|59.256869|Киселёво
138|37.851093|59.252203|Ватагино
298|37.777692|59.253787|пустошь Семенов Карлуш
137|37.792854|59.261886|Карлуш
139|37.783946|59.206959|Кошта
253|37.742422|59.186821|пустошь Прислон
249|37.717511|59.211775|Абрамьево
141|37.840011|59.171027|Тапсома
294|37.900244|59.088519|Будьково
261|37.856286|59.217629|пустошь Шилеево
142|38.028800|59.131545|Семенково
109|38.025697|59.138318|Ивачево
300|37.912539|59.099392|пустошь Хлюстина
291|38.062678|59.132030|пустошь Ладыгин Починок
289|38.075885|59.060660|пустошь Мокроусово`.split("\n").map((row) => {
  const [id, ...point] = row.split("|");
  return [Number(id), point];
}));

const bookId = "0005";
const types = { v: "village", p: "pustosh", s: "selo" };
const ownerNames = new Map([
  [78, ["Полуехт Елизарьев сын Теметцкого"]],
  [79, ["Олексей Михайлов сын Панфилова"]],
  [80, ["Матвей Костянтинов сын Поливанова"]],
  [81, ["Хотен Васильев сын Худошина"]],
  [82, ["Иван Дмитриев сын Косецкого"]],
  [83, ["Андрей Пантелеев сын Екушкина"]],
  [84, ["Федор Дмитриев сын Косецкого"]],
  [85, ["Иван Иванов сын Юрлова"]],
  [86, ["Федор Семенов сын Козлова"]],
  [87, ["Тимофей Родивонов сын Маслова"]],
  [88, ["Лаврентий Елисеев сын Буркова", "Семен Позняков"]],
  [89, ["Юрей Иванов сын Оксентьева"]],
  [90, ["Волынец Матвеев сын Скабеева"]],
  [91, ["Илья Матвеев сын Скабеева"]],
  [92, ["Федор Васильев сын Худошина"]],
  [93, ["Обрам Некрасов"]],
  [94, ["Федор Афонасьев сын Глебобова"]],
  [95, ["Григорий Кузмин сын Булгакова"]],
  [96, ["Ондрей Макаров"]]
]);

const probable = new Map([
  [39, "В NasPunkt (OBJECTID 244) под тем же владельцем и на том же листе указана Раменка. В тексте читается Раменье."],
  [44, "В NasPunkt (OBJECTID 350) указано Вартовское, для 1677–1679 годов — деревня Вартувская. Привязка записи 1626/27 года основана на совпадении названия и расположении среди владений Екушкина."],
  [69, "Под 164об. другая половина Лашуковой названа порозжей; под 174 другая половина Лошаковой записана за Федором Козловым."],
  [73, "По одному полужеребью за теми же владельцами и по пять четвертей пашни лесом поросло. У Юрлова эта пустошь названа бывшим починком Югиным (л. 163об.)."],
  [87, "В NasPunkt (OBJECTID 138) указана Ватагина под тем же владельцем и на том же листе. В тексте читается Датогина."],
  [89, "В NasPunkt (OBJECTID 137) указана пустошь Карлуш Пупулин. Владелец и лист совпадают, в тексте читается Карпуш Пупулин."],
  [101, "NasPunkt (OBJECTID 261) передаёт название как починок Шишлеев, в тексте читается Нокшишлеев. Совпадает владелец, оба названия относятся к деревне на месте починка."],
  [107, "В NasPunkt (OBJECTID 300) записана пустошь Хлюстово за тем же владельцем. В тексте читается Хлютово."],
  [112, "На л. 164об. в разделе Федора Козлова записана половина Лашуковой; её вторая половина названа порозжей. Здесь у Лошаковой вторая половина указана за Козловым."]
]);

const recordPattern = /<div\b[^>]*\bclass="[^"]*\bplace-record\b[^"]*"[^>]*>\s*(?:<h2\b[^>]*>[\s\S]*?<\/h2>\s*)?<h3\b[^>]*id="(0005-0(?:199|200)-place-\d{3})"[^>]*>[\s\S]*?<\/div><\/div>/gu;
const folioPattern = /<span\b[^>]*class="[^"]*\bpage-mark\b[^"]*"[^>]*>\(л\.\s*([^)]+)\)<\/span>/gu;
const plainText = (html) => html.replace(folioPattern, "").replace(/<[^>]+>/gu, "")
  .replace(/&nbsp;/gu, " ").replace(/\s+/gu, " ").trim();

export function up(db) {
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  const fragments = [...html.matchAll(recordPattern)];
  if (fragments.length !== entries.length || fragments.length !== 114) {
    throw new Error("Unexpected settlement record count for the Cherepovets volost.");
  }
  const volost = db.prepare("SELECT id FROM administrative_units WHERE kind = 'volost' AND name = ?").get("Череповец");
  const uezd = db.prepare("SELECT id FROM administrative_units WHERE kind = 'uezd' AND name = ?").get("Белозерский");
  const reserveNumber = db.prepare(
    "INSERT INTO key_sequences (entity, parent_id, last_number) VALUES (?, ?, 1) " +
    "ON CONFLICT (entity, parent_id) DO UPDATE SET last_number = last_number + 1 RETURNING last_number"
  );
  const reserve = (entity, parentId, width) => {
    const number = String(reserveNumber.get(entity, parentId).last_number);
    if (number.length > width) throw new Error("Identifier sequence exhausted for " + entity);
    return (parentId ? parentId + "-" : "") + number.padStart(width, "0");
  };
  const writeUnit = db.prepare("INSERT INTO administrative_units (id, kind, name, label, parent_id) VALUES (?, ?, ?, ?, ?)");
  const volostId = volost?.id ?? reserve("administrative_units", "", 4);
  if (!volost) writeUnit.run(volostId, "volost", "Череповец", "волость Череповец", uezd.id);
  const kuligaId = reserve("administrative_units", "", 4);
  writeUnit.run(kuligaId, "subdivision", "Турховская кулига", null, volostId);

  const getOwner = db.prepare("SELECT id FROM land_owners WHERE name = ?");
  const writeOwner = db.prepare("INSERT INTO land_owners (id, name) VALUES (?, ?)");
  const ownerIds = new Map();
  for (const [number, names] of ownerNames) {
    ownerIds.set(number, names.map((name) => {
      const existing = getOwner.get(name);
      if (existing) return existing.id;
      const id = reserve("land_owners", "", 4);
      writeOwner.run(id, name);
      return id;
    }));
  }

  const sourceOrder = db.prepare("SELECT id FROM fragments WHERE book_id = ? AND position > 2 ORDER BY position DESC").all(bookId);
  const shiftFragment = db.prepare("UPDATE fragments SET position = position + 114 WHERE id = ?");
  for (const { id } of sourceOrder) shiftFragment.run(id);
  db.prepare("UPDATE fragments SET position = position + 111 WHERE book_id = ? AND id = '0005-0200'").run(bookId);

  const insertFragment = db.prepare(
    "INSERT INTO fragments (id, book_id, source_heading_id, folio, position, link_target_id, raw_json) " +
    "VALUES (?, ?, ?, ?, ?, ?, '{}')"
  );
  const insertPlace = db.prepare(
    "INSERT INTO places (id, name, name_origin, type_code, status_code) VALUES (?, ?, 'observed', ?, 'unknown')"
  );
  const insertMention = db.prepare(
    "INSERT INTO mentions (id, place_id, fragment_id, source_name, match_reliability, match_reason) VALUES (?, ?, ?, ?, ?, ?)"
  );
  const insertName = db.prepare(
    "INSERT INTO place_names (id, place_id, name, language, name_kind) VALUES (?, ?, ?, 'ru', 'attested')"
  );
  const insertNameState = db.prepare(
    "INSERT INTO place_name_states (id, place_id, place_name_id, type_code, source_mention_id, " +
    "observed_year, display_period, assertion_kind, position) VALUES (?, ?, ?, ?, ?, '1626/27', '1626/27', 'observed', ?)"
  );
  const insertGeometry = db.prepare(
    "INSERT INTO place_geometries (place_id, longitude, latitude, location_note) VALUES (?, ?, ?, ?)"
  );
  const insertMentionUnit = db.prepare(
    "INSERT INTO mention_administrative_units (mention_id, administrative_unit_id, context_key) VALUES (?, ?, ?)"
  );
  const insertCategory = db.prepare(
    "INSERT INTO mention_land_categories (mention_id, position, code, label) VALUES (?, 0, ?, ?)"
  );
  const insertCategoryOwner = db.prepare(
    "INSERT INTO mention_land_category_owners (mention_id, land_category_position, land_owner_id, position) VALUES (?, 0, ?, ?)"
  );

  const placesByRecord = new Map();
  const headingIds = new Map();
  const replacements = new Map();
  let currentOwner;
  let previousOffset = 0;
  let folio;
  for (const [index, [block, oldHeadingId]] of fragments.entries()) {
    const number = index + 1;
    const [names, typeKey, match = ""] = entries[index];
    const type = types[typeKey];
    const heading = /<h3\b[^>]*>([\s\S]*?)<\/h3>/u.exec(block);
    const headingOffset = fragments[index].index + heading.index + heading[0].length;
    const folios = [...html.slice(previousOffset, headingOffset).matchAll(folioPattern)];
    folio = folios.at(-1)?.[1].trim().replace(/\s+(об\.)$/u, "$1") ?? folio;
    previousOffset = headingOffset;

    const fragmentId = reserve("fragments", bookId, 4);
    const headingId = fragmentId + "-heading";
    const titleId = fragmentId + "-title";
    headingIds.set(oldHeadingId, headingId);
    insertFragment.run(fragmentId, bookId, headingId, folio, number + (number <= 111 ? 1 : 2), titleId);

    const reason = probable.get(number) ?? null;
    const firstRecord = match.startsWith("=") ? Number(match.slice(1)) : number;
    let place = placesByRecord.get(firstRecord);
    if (!place) {
      if (firstRecord !== number) throw new Error("Missing first record for " + oldHeadingId);
      const id = reserve("places", "", 5);
      place = { id, nameIds: new Map(), states: new Set() };
      placesByRecord.set(number, place);
      insertPlace.run(id, names.split("/")[0], type);
      if (match) {
        const [longitude, latitude, databaseName] = locations.get(Number(match));
        const source = "База «Белозерский уезд», NasPunkt, OBJECTID " + match + " («" + databaseName + "»).";
        insertGeometry.run(id, Number(longitude), Number(latitude), reason ? source + " " + reason : source);
      }
    }

    const mentionId = reserve("mentions", fragmentId, 4);
    const sourceName = plainText(heading[1]).replace(/[,.]$/u, "");
    insertMention.run(mentionId, place.id, fragmentId, sourceName, reason ? "probable" : "exact", reason);
    for (const name of names.split("/")) {
      let nameId = place.nameIds.get(name);
      if (!nameId) {
        nameId = reserve("place_names", place.id, 4);
        insertName.run(nameId, place.id, name);
        place.nameIds.set(name, nameId);
      }
      const state = nameId + ":" + type;
      if (place.states.has(state)) continue;
      const stateId = reserve("place_name_states", place.id, 4);
      insertNameState.run(stateId, place.id, nameId, type, mentionId, place.states.size);
      place.states.add(state);
    }

    insertMentionUnit.run(mentionId, uezd.id, "uezd");
    insertMentionUnit.run(mentionId, volostId, "volost");
    if (number === 22 || number === 78) insertMentionUnit.run(mentionId, kuligaId, "subdivision");

    const ownerHeading = /<h2\b[^>]*>([\s\S]*?)<\/h2>/u.exec(block);
    if (ownerHeading) currentOwner = Number(/№\s*(\d+)/u.exec(plainText(ownerHeading[1]))[1]);
    if (number <= 111) {
      insertCategory.run(mentionId, "landowner", currentOwner === 95 ? "Вотчинная" : "Помещичья");
      for (const [position, id] of ownerIds.get(currentOwner).entries()) insertCategoryOwner.run(mentionId, id, position);
    } else if (number === 114) {
      insertCategory.run(mentionId, "church", "Церковная");
    } else {
      insertCategory.run(mentionId, "vacant", "Порозжая");
    }

    const replacement = block.replace(/^<div/u, '<section id="' + fragmentId + '"')
      .replace(/<\/div>$/u, "</section>")
      .replace('<span class="place-title"', '<span id="' + titleId + '" class="place-title"');
    if (!replacement.includes('id="' + titleId + '"')) throw new Error("Missing title for " + oldHeadingId);
    replacements.set(oldHeadingId, replacement);
  }

  const updatedHtml = html.replace(recordPattern, (_, oldHeadingId) => replacements.get(oldHeadingId))
    .replace(/(\b(?:id|href|data-contents-key|data-contents-end|data-section-end)="#?)(0005-0(?:199|200)-place-\d{3})(?=")/gu,
      (attribute, prefix, id) => headingIds.has(id) ? prefix + headingIds.get(id) : attribute);
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?").run(updatedHtml, bookId);
}
