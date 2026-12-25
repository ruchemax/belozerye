export function up(db) {
  const placeId = "00489";
  const mentionId = "0005-0411-0001";
  const place = db.prepare("SELECT type_code FROM places WHERE id = ?").get(placeId);
  if (!place || place.type_code !== "pustosh") throw new Error("The Glupoe wasteland card was not found.");
  if (!db.prepare("SELECT 1 FROM mentions WHERE id = ? AND place_id = ?").get(mentionId, placeId)) {
    throw new Error("The Glupoe wasteland source mention was not found.");
  }
  if (db.prepare("SELECT 1 FROM place_names WHERE place_id = ? AND name = ?").get(placeId, "Над...е?")) {
    throw new Error("The name Над...е? is already present on the Glupoe wasteland card.");
  }

  const nameId = "00489-0002";
  db.prepare("INSERT INTO place_names (id, place_id, name, language, name_kind) VALUES (?, ?, ?, 'ru', 'attested')")
    .run(nameId, placeId, "Над...е?");
  const position = db.prepare(`
    SELECT COALESCE(MAX(position) + 1, 0) AS position
    FROM place_name_states WHERE place_id = ?
  `).get(placeId).position;
  db.prepare(`
    INSERT INTO place_name_states
      (id, place_id, place_name_id, type_code, source_mention_id, observed_year, display_period, assertion_kind, position)
    VALUES (?, ?, ?, ?, ?, '1626/27', '1626/27', 'observed', ?)
  `).run(nameId, placeId, nameId, place.type_code, mentionId, position);
}
