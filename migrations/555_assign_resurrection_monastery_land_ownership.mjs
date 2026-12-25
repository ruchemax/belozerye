export function up(db) {
  const name = "Воскресенский монастырь";
  const monastery = db.prepare("SELECT id FROM places WHERE id = '00417' AND name = ?").get(name);
  if (!monastery) throw new Error("The Resurrection Monastery card was not found.");

  const mentions = db.prepare(`
    SELECT m.id, c.position
    FROM mentions m JOIN fragments f ON f.id = m.fragment_id
    JOIN mention_land_categories c ON c.mention_id = m.id
    WHERE f.book_id = '0005' AND m.place_id IN ('00411', '00459', '00495')
      AND c.display_period IS NULL AND c.code IN ('monastery', 'patriarchal')
  `).all();
  if (mentions.length !== 3) throw new Error("Expected three dependent settlements of the Resurrection Monastery.");

  const floor = db.prepare("SELECT MAX(CAST(id AS INTEGER)) AS number FROM land_owners").get().number;
  const { last_number } = db.prepare(`
    INSERT INTO key_sequences (entity, parent_id, last_number) VALUES ('land_owners', '', ? + 1)
    ON CONFLICT (entity, parent_id) DO UPDATE SET last_number = MAX(key_sequences.last_number + 1, excluded.last_number)
    RETURNING last_number
  `).get(floor);
  const ownerId = String(last_number).padStart(4, "0");
  db.prepare("INSERT INTO land_owners (id, name, location_place_id) VALUES (?, ?, ?)")
    .run(ownerId, name, monastery.id);

  const setCategory = db.prepare(`
    UPDATE mention_land_categories SET code = 'patriarchal', label = 'Патриаршая'
    WHERE mention_id = ? AND position = ?
  `);
  const addOwner = db.prepare(`
    INSERT INTO mention_land_category_owners (mention_id, land_category_position, land_owner_id, position)
    VALUES (?, ?, ?, 0)
  `);
  for (const { id, position } of mentions) {
    setCategory.run(id, position);
    addOwner.run(id, position, ownerId);
  }
}
