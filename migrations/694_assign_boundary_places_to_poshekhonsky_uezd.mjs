export function up(db) {
  const name = "Пошехонский";
  let unit = db.prepare("SELECT id FROM administrative_units WHERE kind = 'uezd' AND name = ?").get(name);
  if (!unit) {
    const { last_number: number } = db.prepare(`
      INSERT INTO key_sequences (entity, parent_id, last_number)
      VALUES ('administrative_units', '', (SELECT MAX(CAST(id AS INTEGER)) + 1 FROM administrative_units))
      ON CONFLICT (entity, parent_id) DO UPDATE
        SET last_number = MAX(key_sequences.last_number + 1, excluded.last_number)
      RETURNING last_number
    `).get();
    unit = { id: String(number).padStart(4, "0") };
    db.prepare("INSERT INTO administrative_units (id, kind, name) VALUES (?, 'uezd', ?)")
      .run(unit.id, name);
  }

  db.prepare(`
    INSERT INTO mention_administrative_units (mention_id, administrative_unit_id, context_key)
    VALUES ('0005-0419-0001', ?, 'uezd'), ('0005-0332-0001', ?, 'uezd')
  `).run(unit.id, unit.id);
}
