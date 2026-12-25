export function up(db) {
  const placeId = "00408";
  const sourceMentionId = "0005-0331-0001";
  const mentionId = "0005-0419-0002";
  const fragmentId = "0005-0419";
  const sourceName = "починку Середнему, Ротлино [Рослино] тож";
  if (!db.prepare("SELECT 1 FROM mentions WHERE id = ? AND place_id = ?").get(sourceMentionId, placeId)) {
    throw new Error("The original Roslino mention was not found.");
  }
  if (db.prepare("SELECT 1 FROM mentions WHERE id = ?").get(mentionId)) {
    throw new Error("The second Roslino source mention already exists.");
  }
  const fragment = db.prepare("SELECT raw_json FROM fragments WHERE id = ? AND book_id = '0005'").get(fragmentId);
  if (!fragment || JSON.parse(fragment.raw_json ?? "{}").source_context_paragraph_id !== `${fragmentId}-paragraph`) {
    throw new Error("The full paragraph anchor for the Roslino boundary fragment was not found.");
  }

  db.prepare(`
    INSERT INTO mentions (id, place_id, fragment_id, source_name, match_reliability)
    VALUES (?, ?, ?, ?, 'exact')
  `).run(mentionId, placeId, fragmentId, sourceName);
  db.prepare(`
    INSERT INTO mention_administrative_units (mention_id, administrative_unit_id, context_key)
    SELECT ?, administrative_unit_id, context_key
    FROM mention_administrative_units WHERE mention_id = ?
  `).run(mentionId, sourceMentionId);
  db.prepare(`
    INSERT INTO mention_land_categories (mention_id, position, code, label, display_period)
    SELECT ?, position, code, label, display_period
    FROM mention_land_categories WHERE mention_id = ?
  `).run(mentionId, sourceMentionId);
  db.prepare(`
    INSERT INTO mention_land_category_owners (mention_id, land_category_position, land_owner_id, position)
    SELECT ?, land_category_position, land_owner_id, position
    FROM mention_land_category_owners WHERE mention_id = ?
  `).run(mentionId, sourceMentionId);
}
