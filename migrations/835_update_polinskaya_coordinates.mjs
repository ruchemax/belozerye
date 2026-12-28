export function up(db) {
  const updated = db.prepare(`
    UPDATE place_geometries
    SET longitude = ?, latitude = ?
    WHERE place_id = ? AND EXISTS (
      SELECT 1 FROM places WHERE id = place_geometries.place_id AND name = 'Полинская'
    )
  `).run(38 + 5 / 60 + 3.635 / 3600, 59 + 7 / 60 + 14.717 / 3600, "00506");
  if (updated.changes !== 1) throw new Error("The Polinskaya place coordinates were not found.");
}
