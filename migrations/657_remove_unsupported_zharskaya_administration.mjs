export function up(db) {
  const mentionId = "0005-0419-0001";
  if (!db.prepare("SELECT 1 FROM mentions WHERE id = ? AND place_id = '00497'").get(mentionId)) {
    throw new Error("The Жарская mention was not found.");
  }
  db.prepare("DELETE FROM mention_administrative_units WHERE mention_id = ?").run(mentionId);
}
