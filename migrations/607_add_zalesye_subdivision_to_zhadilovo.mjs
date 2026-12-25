export function up(db) {
  const { last_number: number } = db.prepare(`
    INSERT INTO key_sequences (entity, parent_id, last_number)
    VALUES ('administrative_units', '', (SELECT MAX(CAST(id AS INTEGER)) + 1 FROM administrative_units))
    ON CONFLICT (entity, parent_id) DO UPDATE
      SET last_number = MAX(key_sequences.last_number + 1, excluded.last_number)
    RETURNING last_number
  `).get();
  const unitId = String(number).padStart(4, "0");
  db.prepare(`
    INSERT INTO administrative_units (id, kind, name, parent_id)
    VALUES (?, 'subdivision', 'Залесье', '0023')
  `).run(unitId);
  db.prepare(`
    INSERT INTO mention_administrative_units (mention_id, administrative_unit_id, context_key)
    VALUES ('0005-0326-0001', ?, 'subdivision')
  `).run(unitId);
  db.prepare(`
    INSERT INTO fragment_administrative_units (fragment_id, administrative_unit_id, context_key)
    VALUES ('0005-0326', ?, 'subdivision')
  `).run(unitId);
}
