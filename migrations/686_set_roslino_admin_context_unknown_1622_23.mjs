export function up(db) {
  const mentionId = "0005-0419-0002";
  const mention = db.prepare("SELECT place_id, fragment_id FROM mentions WHERE id = ?").get(mentionId);
  if (!mention || mention.place_id !== "00408" || mention.fragment_id !== "0005-0419") {
    throw new Error("The 1622/23 Roslino mention was not found.");
  }
  const fragment = db.prepare("SELECT raw_json FROM fragments WHERE id = ? AND book_id = '0005'")
    .get(mention.fragment_id);
  const settings = JSON.parse(fragment?.raw_json ?? "{}");
  if (settings.administrative_context_unknown !== true
      || settings.administrative_context_display_period !== "1622/23") {
    throw new Error("The Roslino fragment is not marked with unknown administrative context for 1622/23.");
  }
  db.prepare("DELETE FROM mention_administrative_units WHERE mention_id = ?").run(mentionId);
}
