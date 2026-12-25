export function up(db) {
  const volost = db.prepare("SELECT id FROM administrative_units WHERE kind = 'volost' AND name = ?")
    .get("Череповец");
  if (!volost) throw new Error("The Cherepovets volost was not found.");

  const settlements = db.prepare(`
    SELECT m.id AS mention_id, f.id AS fragment_id
    FROM mentions m JOIN fragments f ON f.id = m.fragment_id
    WHERE f.book_id = '0005' AND f.source_heading_id GLOB '0005-0201-place-00[4-8]'
  `).all();
  if (settlements.length !== 5) throw new Error("Expected five settlements belonging to Fedosyevo.");

  const floor = db.prepare("SELECT MAX(CAST(id AS INTEGER)) AS number FROM administrative_units").get().number;
  const next = db.prepare(`
    INSERT INTO key_sequences (entity, parent_id, last_number) VALUES ('administrative_units', '', ? + 1)
    ON CONFLICT (entity, parent_id) DO UPDATE SET last_number = MAX(key_sequences.last_number + 1, excluded.last_number)
    RETURNING last_number
  `).get(floor).last_number;
  const seloId = String(next).padStart(4, "0");
  db.prepare("INSERT INTO administrative_units (id, kind, name, label, parent_id) VALUES (?, 'selo', ?, ?, ?)")
    .run(seloId, "Федосьево", "село Федосьево", volost.id);

  const linkMention = db.prepare(`
    INSERT INTO mention_administrative_units (mention_id, administrative_unit_id, context_key) VALUES (?, ?, 'selo')
  `);
  const linkFragment = db.prepare(`
    INSERT INTO fragment_administrative_units (fragment_id, administrative_unit_id, context_key) VALUES (?, ?, 'selo')
  `);
  for (const { mention_id, fragment_id } of settlements) {
    linkMention.run(mention_id, seloId);
    linkFragment.run(fragment_id, seloId);
  }
}
