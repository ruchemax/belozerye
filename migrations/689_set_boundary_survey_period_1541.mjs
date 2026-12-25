export function up(db) {
  const boundaryMentions = ["0005-0419-0002", "0005-0332-0001", "0005-0419-0001"];
  const placeholders = boundaryMentions.map(() => "?").join(", ");
  const updateNames = db.prepare(`
    UPDATE place_name_states
    SET observed_year = '1541', display_period = '1541'
    WHERE source_mention_id IN (${placeholders}) AND observed_year = '1626/27'
  `).run(...boundaryMentions);
  if (updateNames.changes !== 5) throw new Error(`Expected five boundary-derived names, updated ${updateNames.changes}.`);

  const updateLand = db.prepare(`
    UPDATE mention_land_categories
    SET display_period = '1541'
    WHERE mention_id IN (${placeholders}) AND display_period = '1626/27'
  `).run(...boundaryMentions);
  if (updateLand.changes !== 3) throw new Error(`Expected three boundary-derived land affiliations, updated ${updateLand.changes}.`);

  for (const fragmentId of ["0005-0332", "0005-0419"]) {
    const row = db.prepare("SELECT raw_json FROM fragments WHERE id = ? AND book_id = '0005'").get(fragmentId);
    if (!row) throw new Error(`Missing boundary fragment ${fragmentId}.`);
    const settings = JSON.parse(row.raw_json ?? "{}");
    if (settings.administrative_context_unknown !== true
        || settings.administrative_context_display_period !== "1626/27") {
      throw new Error(`Unexpected administrative period on boundary fragment ${fragmentId}.`);
    }
    settings.administrative_context_display_period = "1541";
    db.prepare("UPDATE fragments SET raw_json = ? WHERE id = ? AND book_id = '0005'")
      .run(JSON.stringify(settings), fragmentId);
  }

  db.prepare("DELETE FROM mention_administrative_units WHERE mention_id = '0005-0419-0002'").run();
}
