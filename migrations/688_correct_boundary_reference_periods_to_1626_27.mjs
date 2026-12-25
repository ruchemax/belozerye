export function up(db) {
  const updateNamePeriod = db.prepare(`
    UPDATE place_name_states
    SET observed_year = '1626/27', display_period = '1626/27'
    WHERE place_id = ? AND source_mention_id = ? AND observed_year = '1622/23'
  `);
  for (const [placeId, mentionId] of [
    ["00408", "0005-0419-0002"],
    ["00409", "0005-0332-0001"],
    ["00497", "0005-0419-0001"]
  ]) {
    updateNamePeriod.run(placeId, mentionId);
  }

  db.prepare(`
    UPDATE mention_land_categories
    SET display_period = '1626/27'
    WHERE mention_id IN ('0005-0419-0002', '0005-0332-0001', '0005-0419-0001')
      AND display_period = '1622/23'
  `).run();

  for (const fragmentId of ["0005-0332", "0005-0419"]) {
    const row = db.prepare("SELECT raw_json FROM fragments WHERE id = ? AND book_id = '0005'").get(fragmentId);
    if (!row) throw new Error(`Missing boundary fragment ${fragmentId}.`);
    const settings = JSON.parse(row.raw_json ?? "{}");
    if (settings.administrative_context_unknown !== true
        || settings.administrative_context_display_period !== "1622/23") {
      throw new Error(`Unexpected administrative period on boundary fragment ${fragmentId}.`);
    }
    settings.administrative_context_display_period = "1626/27";
    db.prepare("UPDATE fragments SET raw_json = ? WHERE id = ? AND book_id = '0005'")
      .run(JSON.stringify(settings), fragmentId);
  }

  db.prepare(`
    INSERT OR IGNORE INTO mention_administrative_units (mention_id, administrative_unit_id, context_key, display_label)
    SELECT '0005-0419-0002', administrative_unit_id, context_key, display_label
    FROM mention_administrative_units WHERE mention_id = '0005-0331-0001'
  `).run();
}
