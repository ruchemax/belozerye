export function up(db) {
  const placeId = "00409";
  const mentionId = "0005-0331-0002";
  const retainedMentionId = "0005-0332-0001";
  if (!db.prepare("SELECT 1 FROM mentions WHERE id = ? AND place_id = ? AND fragment_id = '0005-0331'")
    .get(mentionId, placeId)) {
    throw new Error("The Подсосенный mention in the Roslino fragment was not found.");
  }
  if (!db.prepare("SELECT 1 FROM mentions WHERE id = ? AND place_id = ? AND fragment_id = '0005-0332'")
    .get(retainedMentionId, placeId)) {
    throw new Error("The separate Подсосенный boundary mention was not found.");
  }

  db.prepare("UPDATE place_name_states SET source_mention_id = ? WHERE source_mention_id = ?")
    .run(retainedMentionId, mentionId);
  db.prepare("DELETE FROM mention_land_category_owners WHERE mention_id = ?").run(mentionId);
  db.prepare("DELETE FROM mention_land_categories WHERE mention_id = ?").run(mentionId);
  db.prepare("DELETE FROM mention_administrative_units WHERE mention_id = ?").run(mentionId);
  db.prepare("DELETE FROM mentions WHERE id = ?").run(mentionId);

  const fragment = db.prepare("SELECT raw_json FROM fragments WHERE id = '0005-0331' AND book_id = '0005'").get();
  if (fragment) {
    const settings = JSON.parse(fragment.raw_json ?? "{}");
    delete settings.administrative_context_unknown;
    db.prepare("UPDATE fragments SET raw_json = ? WHERE id = '0005-0331' AND book_id = '0005'")
      .run(JSON.stringify(settings));
  }
}
