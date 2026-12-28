export function up(db) {
  const updated = db.prepare(`
    UPDATE place_geometries
    SET longitude = ?, latitude = ?
    WHERE place_id = ? AND EXISTS (
      SELECT 1 FROM places WHERE id = place_geometries.place_id AND name = 'Цылинская'
    )
  `).run(38 + 3 / 60 + 2.731 / 3600, 59 + 6 / 60 + 7.118 / 3600, "00339");
  if (updated.changes !== 1) throw new Error("The Tsylinskaya place coordinates were not found.");
}
