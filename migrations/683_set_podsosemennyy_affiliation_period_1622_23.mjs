export function up(db) {
  const fragmentId = "0005-0332";
  const mentionId = "0005-0332-0001";
  const fragmentRow = db.prepare("SELECT raw_json FROM fragments WHERE id = ? AND book_id = '0005'").get(fragmentId);
  if (!fragmentRow) throw new Error("The Podsosemennyy source fragment was not found.");
  const settings = JSON.parse(fragmentRow.raw_json ?? "{}");
  if (settings.administrative_context_unknown !== true) {
    throw new Error("The Podsosemennyy fragment is not marked as having unknown administrative context.");
  }
  settings.administrative_context_display_period = "1622/23";
  db.prepare("UPDATE fragments SET raw_json = ? WHERE id = ? AND book_id = '0005'")
    .run(JSON.stringify(settings), fragmentId);

  const result = db.prepare(`
    UPDATE mention_land_categories
    SET display_period = '1622/23'
    WHERE mention_id = ? AND position = 0 AND code = 'palace' AND label = 'Дворцовая'
      AND display_period IS NULL
  `).run(mentionId);
  if (result.changes !== 1) throw new Error("The Podsosemennyy palace affiliation was not found.");
}
