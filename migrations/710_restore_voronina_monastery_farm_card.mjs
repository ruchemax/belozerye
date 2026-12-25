export function up(db) {
  const placeId = "00496";
  const fragmentId = "0005-0418";
  const mentionId = "0005-0418-0001";
  const paragraphId = "0005-0418-paragraph";
  const name = "Монастырский дворец";
  const sourceName = "Да за монастырем манастырской дворец коровей и конюшенной";
  const original = '<p class="record-prose">Да за монастырем <span id="0005-0418">манастырской дворец коровей и конюшенной один</span>';
  const { html } = db.prepare("SELECT html FROM book_documents WHERE book_id = '0005'").get();
  if (html.split(original).length !== 2) throw new Error("Expected one Voronina monastery farm paragraph.");

  const monastery = db.prepare("SELECT longitude, latitude FROM place_geometries WHERE place_id = '00483'").get();
  if (!monastery) throw new Error("The monastery coordinates were not found.");
  const latitudeOffset = (100 / 6371008.8) * (180 / Math.PI);
  db.prepare("INSERT INTO places (id, name, name_origin, type_code, status_code) VALUES (?, ?, 'editorial', 'dvor', 'unknown')")
    .run(placeId, name);
  db.prepare("INSERT INTO place_geometries (place_id, longitude, latitude, location_note) VALUES (?, ?, ?, ?)")
    .run(placeId, monastery.longitude, monastery.latitude + latitudeOffset, "Условная точка в 100 м к северу от монастыря Воронина пустыня.");
  db.prepare(`
    INSERT INTO fragments (id, book_id, source_heading_id, folio, position, raw_json)
    VALUES (?, '0005', ?, '660', 412, ?)
  `).run(fragmentId, fragmentId, JSON.stringify({
    inline_place_mention: true,
    source_context_paragraph_id: paragraphId
  }));
  db.prepare("INSERT INTO mentions (id, place_id, fragment_id, source_name, match_reliability) VALUES (?, ?, ?, ?, 'exact')")
    .run(mentionId, placeId, fragmentId, sourceName);
  const nameId = `${placeId}-0001`;
  db.prepare("INSERT INTO place_names (id, place_id, name, language, name_kind) VALUES (?, ?, ?, 'ru', 'attested')")
    .run(nameId, placeId, name);
  db.prepare(`
    INSERT INTO place_name_states
      (id, place_id, place_name_id, source_mention_id, observed_year, display_period, assertion_kind, position)
    VALUES (?, ?, ?, ?, '1626/27', '1626/27', 'observed', 0)
  `).run(nameId, placeId, nameId, mentionId);
  db.prepare(`
    INSERT INTO mention_administrative_units (mention_id, administrative_unit_id, context_key, display_label)
    SELECT ?, administrative_unit_id, context_key, display_label
    FROM mention_administrative_units WHERE mention_id = '0005-0203-0001'
  `).run(mentionId);
  db.prepare(`
    INSERT INTO mention_land_categories (mention_id, position, code, label)
    VALUES (?, 0, 'monastery', 'Монастырская')
  `).run(mentionId);
  db.prepare(`
    INSERT INTO mention_land_category_owners (mention_id, land_category_position, land_owner_id, position)
    SELECT ?, 0, id, 0 FROM land_owners WHERE name = 'Монастырь Воронина пустыня'
  `).run(mentionId);

  const replacement = `<p id="${paragraphId}" class="record-prose"><a id="${fragmentId}" class="place-mention place-name" href="../../places/${placeId}/" target="_top">${sourceName}</a> один`;
  db.prepare("UPDATE book_documents SET html = ? WHERE book_id = '0005'")
    .run(html.replace(original, replacement));
}
