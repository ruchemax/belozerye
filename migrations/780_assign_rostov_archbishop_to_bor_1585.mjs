export function up(db) {
  const { id: mentionId } = db.prepare(`
    SELECT mentions.id
    FROM mentions JOIN fragments ON fragments.id = mentions.fragment_id
    WHERE mentions.place_id = '00478' AND fragments.book_id = '0003'
      AND json_extract(fragments.raw_json, '$.source_context_paragraph_id') = 'topromskoy-fish-weir-1585'
  `).get() ?? {};
  if (!mentionId) throw new Error("Missing the 1585 mention of Bor.");

  const name = "Ростовский архиепископ";
  let owner = db.prepare("SELECT id FROM land_owners WHERE name = ?").get(name);
  if (!owner) {
    const { last_number } = db.prepare(`
      INSERT INTO key_sequences (entity, parent_id, last_number)
      VALUES ('land_owners', '', (SELECT COALESCE(MAX(CAST(id AS INTEGER)), 0) + 1 FROM land_owners))
      ON CONFLICT (entity, parent_id) DO UPDATE
        SET last_number = MAX(key_sequences.last_number + 1, excluded.last_number)
      RETURNING last_number
    `).get();
    owner = { id: String(last_number).padStart(4, "0") };
    db.prepare("INSERT INTO land_owners (id, name) VALUES (?, ?)").run(owner.id, name);
  }

  db.prepare(`
    UPDATE mention_land_categories SET code = 'archiepiscopal', label = 'Архиепископская'
    WHERE mention_id = ? AND position = 0
  `).run(mentionId);
  db.prepare(`
    INSERT INTO mention_land_category_owners (mention_id, land_category_position, land_owner_id, position)
    VALUES (?, 0, ?, 0)
  `).run(mentionId, owner.id);
}
