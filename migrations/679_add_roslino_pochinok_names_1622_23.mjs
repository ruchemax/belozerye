export function up(db) {
  const placeId = "00408";
  const mentionId = "0005-0419-0002";
  const mention = db.prepare("SELECT source_name FROM mentions WHERE id = ? AND place_id = ?")
    .get(mentionId, placeId);
  if (!mention || !mention.source_name.includes("Середнему") || !mention.source_name.includes("Рослино")) {
    throw new Error("The 1622/23 Roslino and Serednee source mention was not found.");
  }

  const addName = db.prepare("INSERT INTO place_names (id, place_id, name, language, name_kind) VALUES (?, ?, ?, 'ru', 'attested')");
  addName.run("00408-0003", placeId, "Середнее");

  const addState = db.prepare(`
    INSERT INTO place_name_states
      (id, place_id, place_name_id, type_code, source_mention_id, observed_year, display_period, assertion_kind, position)
    VALUES (?, ?, ?, 'pochinok', ?, '1622/23', '1622/23', 'observed', ?)
  `);
  addState.run("00408-0003", placeId, "00408-0002", mentionId, 2);
  addState.run("00408-0004", placeId, "00408-0003", mentionId, 3);
  addState.run("00408-0005", placeId, "00408-0001", mentionId, 4);
}
