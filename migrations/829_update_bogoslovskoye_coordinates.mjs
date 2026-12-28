export function up(db) {
  const placeId = "00499";
  const longitude = 38 + 48.663 / 3600;
  const latitude = 59 + 7 / 60 + 52.323 / 3600;
  const updated = db.prepare(`
    UPDATE place_geometries
    SET longitude = ?, latitude = ?
    WHERE place_id = ? AND EXISTS (
      SELECT 1 FROM places WHERE id = place_geometries.place_id AND name = 'Богословское'
    )
  `).run(longitude, latitude, placeId);
  if (updated.changes !== 1) throw new Error("The Bogoslovskoye settlement coordinates were not found.");

  const offset = (100 / 6371008.8) * (180 / Math.PI);
  const moveMarker = db.prepare(`
    UPDATE church_geometries
    SET longitude = ?, latitude = ?
    WHERE source = ? AND church_id IN (SELECT id FROM churches WHERE location_place_id = ?)
  `);
  for (const [direction, sign] of [["югу", -1], ["северу", 1]]) {
    const marker = moveMarker.run(longitude, latitude + sign * offset,
      `Условная точка в 100 м к ${direction} от села Богословского.`, placeId);
    if (marker.changes !== 1) throw new Error(`Expected one Bogoslovskoye church marker: ${direction}.`);
  }
}
