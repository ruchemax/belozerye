export function up(db) {
  const placeId = "00409";
  const mentions = db.prepare("SELECT id, fragment_id FROM mentions WHERE place_id = ?").all(placeId);
  const fragmentIds = new Set(mentions.map((mention) => mention.fragment_id));
  if (mentions.length !== 2 || !fragmentIds.has("0005-0331") || !fragmentIds.has("0005-0332")) {
    throw new Error(`Expected two Подсосенный source mentions in fragments 0005-0331 and 0005-0332, found ${mentions.length}.`);
  }
  const setFragmentUnknown = db.prepare(`
    UPDATE fragments
    SET raw_json = json_set(
      json_set(COALESCE(raw_json, '{}'), '$.administrative_context_partial', json('true')),
      '$.administrative_context_unknown', json('true')
    )
    WHERE id = ? AND book_id = '0005'
  `);
  for (const mention of mentions) {
    db.prepare("DELETE FROM mention_administrative_units WHERE mention_id = ?").run(mention.id);
    setFragmentUnknown.run(mention.fragment_id);
  }
}
