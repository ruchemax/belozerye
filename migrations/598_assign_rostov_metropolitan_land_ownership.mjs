export function up(db) {
  const name = "Ростовский митрополит";
  let owner = db.prepare("SELECT id FROM land_owners WHERE name = ?").get(name);
  if (!owner) {
    const { last_number } = db.prepare(`
      INSERT INTO key_sequences (entity, parent_id, last_number)
      VALUES ('land_owners', '', (SELECT COALESCE(MAX(CAST(id AS INTEGER)), 0) + 1 FROM land_owners))
      ON CONFLICT (entity, parent_id) DO UPDATE
        SET last_number = MAX(key_sequences.last_number + 1, excluded.last_number)
      RETURNING last_number
    `).get();
    const id = String(last_number).padStart(4, "0");
    db.prepare("INSERT INTO land_owners (id, name) VALUES (?, ?)").run(id, name);
    owner = { id };
  }

  db.prepare(`
    INSERT INTO mention_land_category_owners (mention_id, land_category_position, land_owner_id, position)
    SELECT category.mention_id, category.position, ?, COALESCE((
      SELECT MAX(existing.position) + 1
      FROM mention_land_category_owners AS existing
      WHERE existing.mention_id = category.mention_id AND existing.land_category_position = category.position
    ), 0)
    FROM mention_land_categories AS category
    JOIN mention_administrative_units AS unit ON unit.mention_id = category.mention_id
    WHERE category.code = 'metropolitan'
      AND unit.context_key = 'volost' AND unit.administrative_unit_id = '0023'
    ON CONFLICT (mention_id, land_category_position, land_owner_id) DO NOTHING
  `).run(owner.id);
}
