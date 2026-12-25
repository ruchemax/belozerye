export function up(db) {
  const placeId = "00396";
  const fragmentId = "0005-0219";
  const sourceName = "в деревне Носовской";

  const fragment = db.prepare(
    "SELECT 1 FROM fragments WHERE id = ? AND book_id = '0005'"
  ).get(fragmentId);
  if (!fragment) throw new Error("Missing book fragment " + fragmentId);

  const existing = db.prepare(
    "SELECT id FROM mentions WHERE place_id = ? AND fragment_id = ? AND source_name = ?"
  ).get(placeId, fragmentId, sourceName);
  if (existing) return;

  const sequence = db.prepare(`
    INSERT INTO key_sequences (entity, parent_id, last_number) VALUES ('mentions', ?, 1)
    ON CONFLICT (entity, parent_id) DO UPDATE SET last_number = last_number + 1
    RETURNING last_number
  `).get(fragmentId).last_number;
  const mentionId = fragmentId + "-" + String(sequence).padStart(4, "0");
  db.prepare(`
    INSERT INTO mentions (id, place_id, fragment_id, source_name, match_reliability)
    VALUES (?, ?, ?, ?, 'exact')
  `).run(mentionId, placeId, fragmentId, sourceName);
}
