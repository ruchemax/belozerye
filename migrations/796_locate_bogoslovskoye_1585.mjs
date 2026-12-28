export function up(db) {
  const bookId = "0003";
  const placeName = "Богословское";
  const sourceName = "Село Богословское";
  const heading = `<span class="place-mention">${sourceName}</span>`;
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = ?").get(bookId);
  if (html.split(heading).length !== 2) throw new Error("Expected one Bogoslovskoye settlement reference.");

  const churchSources = db.prepare(`
    SELECT churches.id, churches.location_place_id, fragments.id AS fragment_id, fragments.position
    FROM churches
    JOIN church_sources ON church_sources.church_id = churches.id
    JOIN fragments ON fragments.id = church_sources.fragment_id
    WHERE fragments.book_id = ? AND churches.name IN (?, ?)
    ORDER BY churches.id
  `).all(bookId, "Церковь Иоанна Богослова", "Церковь Воздвижения Честного Креста");
  if (churchSources.length !== 2 || churchSources[0].fragment_id !== churchSources[1].fragment_id
    || churchSources.some(({ location_place_id }) => location_place_id !== null)) {
    throw new Error("Expected two unlocated churches in the Bogoslovskoye record.");
  }
  const { fragment_id: paragraphId, position } = churchSources[0];
  if (!html.includes(`<p id="${paragraphId}" class="record-prose">${heading}`)) {
    throw new Error("The Bogoslovskoye settlement and churches must share a source paragraph.");
  }

  const reserveNumber = db.prepare(`
    INSERT INTO key_sequences (entity, parent_id, last_number) VALUES (?, ?, 1)
    ON CONFLICT (entity, parent_id) DO UPDATE SET last_number = last_number + 1
    RETURNING last_number
  `);
  const reserveId = (entity, parentId, width) => {
    const number = String(reserveNumber.get(entity, parentId).last_number);
    if (number.length > width) throw new Error(`Identifiers exhausted for ${entity}.`);
    const suffix = number.padStart(width, "0");
    return parentId ? `${parentId}-${suffix}` : suffix;
  };
  const placeId = reserveId("places", "", 5);
  const fragmentId = reserveId("fragments", bookId, 4);
  const mentionId = reserveId("mentions", fragmentId, 4);
  const nameId = reserveId("place_names", placeId, 4);
  const stateId = reserveId("place_name_states", placeId, 4);
  const uezd = db.prepare("SELECT id FROM administrative_units WHERE kind = 'uezd' AND name = 'Белозерский'").get().id;
  const volost = reserveId("administrative_units", "", 4);
  db.prepare("INSERT INTO administrative_units (id, kind, name, label, parent_id) VALUES (?, 'volost', ?, ?, ?)")
    .run(volost, "Заягорбье", "Заягорбская волость", uezd);

  db.prepare("INSERT INTO places (id, name, name_origin, type_code, status_code) VALUES (?, ?, 'observed', 'selo', 'unknown')")
    .run(placeId, placeName);
  db.prepare("INSERT INTO place_geometries (place_id, longitude, latitude, location_note) VALUES (?, ?, ?, ?)")
    .run(placeId, 38 + 23.009 / 3600, 59 + 7 / 60 + 49.19 / 3600, "Координаты: 38°0′23.009″ в. д., 59°7′49.19″ с. ш.");

  const following = db.prepare("SELECT id FROM fragments WHERE book_id = ? AND position >= ? ORDER BY position DESC");
  const shift = db.prepare("UPDATE fragments SET position = position + 1 WHERE id = ?");
  for (const { id } of following.all(bookId, position)) shift.run(id);
  db.prepare(`
    INSERT INTO fragments (id, book_id, source_heading_id, folio, position, raw_json)
    VALUES (?, ?, ?, '1506об.', ?, ?)
  `).run(fragmentId, bookId, fragmentId, position, JSON.stringify({
    inline_place_mention: true,
    source_context_paragraph_id: paragraphId,
    source_context_paragraph_only: true
  }));
  db.prepare("INSERT INTO mentions (id, place_id, fragment_id, source_name, match_reliability) VALUES (?, ?, ?, ?, 'exact')")
    .run(mentionId, placeId, fragmentId, sourceName);
  db.prepare("INSERT INTO place_names (id, place_id, name, name_kind) VALUES (?, ?, ?, 'attested')")
    .run(nameId, placeId, placeName);
  db.prepare(`
    INSERT INTO place_name_states
      (id, place_id, place_name_id, type_code, source_mention_id, observed_year, display_period, assertion_kind, position)
    VALUES (?, ?, ?, 'selo', ?, '1585', '1585', 'observed', 0)
  `).run(stateId, placeId, nameId, mentionId);
  const addContext = db.prepare(`
    INSERT INTO mention_administrative_units (mention_id, administrative_unit_id, context_key, display_label)
    VALUES (?, ?, ?, ?)
  `);
  addContext.run(mentionId, uezd, "uezd", null);
  addContext.run(mentionId, volost, "volost", "Заягорбская волость");
  db.prepare("INSERT INTO mention_land_categories (mention_id, position, label) VALUES (?, 0, 'Не указана')")
    .run(mentionId);

  const locateChurch = db.prepare("UPDATE churches SET location_place_id = ? WHERE id = ?");
  for (const { id } of churchSources) locateChurch.run(placeId, id);

  const link = `<a id="${fragmentId}" class="place-mention place-name" href="../../places/${placeId}/" target="_top">${sourceName}</a>`;
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = ?")
    .run(html.replace(heading, link), bookId);
}
