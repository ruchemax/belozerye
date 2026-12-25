export function up(db) {
  const uezd = db.prepare(`
    INSERT INTO mention_administrative_units (mention_id, administrative_unit_id, context_key)
    SELECT '0005-0419-0003', administrative_unit_id, context_key
    FROM mention_administrative_units
    WHERE mention_id = '0005-0203-0001' AND context_key = 'uezd'
  `).run();
  if (uezd.changes !== 1) throw new Error("Expected one uezd for Voronina Monastery.");

  const land = db.prepare(`
    INSERT INTO mention_land_categories (mention_id, position, code, label, display_period)
    SELECT '0005-0419-0003', position, code, label, '1541'
    FROM mention_land_categories
    WHERE mention_id = '0005-0203-0001' AND code = 'monastery'
  `).run();
  if (land.changes !== 1) throw new Error("Expected one monastery land category.");

  db.prepare(`
    UPDATE fragments
    SET raw_json = json_remove(raw_json, '$.source_only_mention_ids')
    WHERE id = '0005-0419' AND book_id = '0005'
  `).run();
}
