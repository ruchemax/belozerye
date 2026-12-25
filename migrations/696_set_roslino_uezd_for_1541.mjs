export function up(db) {
  const result = db.prepare(`
    INSERT INTO mention_administrative_units (mention_id, administrative_unit_id, context_key)
    SELECT '0005-0419-0002', administrative_unit_id, context_key
    FROM mention_administrative_units
    WHERE mention_id = '0005-0331-0001' AND context_key = 'uezd'
  `).run();
  if (result.changes !== 1) throw new Error("Expected one uezd for the Roslino source mention.");
}
