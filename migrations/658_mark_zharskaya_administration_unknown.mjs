export function up(db) {
  const fragmentId = "0005-0419";
  const mentionId = "0005-0419-0001";
  if (!db.prepare("SELECT 1 FROM fragments WHERE id = ? AND book_id = '0005'").get(fragmentId)) {
    throw new Error("The Жарская source fragment was not found.");
  }
  if (!db.prepare("SELECT 1 FROM mentions WHERE id = ? AND place_id = '00497'").get(mentionId)) {
    throw new Error("The Жарская mention was not found.");
  }
  const remainingContext = db.prepare("SELECT 1 FROM mention_administrative_units WHERE mention_id = ?").get(mentionId);
  if (remainingContext) throw new Error("Administrative context remains on the Жарская mention.");

  db.prepare(`
    UPDATE fragments
    SET raw_json = json_set(COALESCE(raw_json, '{}'), '$.administrative_context_partial', json('true'))
    WHERE id = ? AND book_id = '0005'
  `).run(fragmentId);
}
