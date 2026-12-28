export function up(db) {
  const placeId = "00508";
  if (!db.prepare("SELECT 1 FROM places WHERE id = ? AND name = 'Телятево'").get(placeId)) {
    throw new Error("The Telyatevo place card was not found.");
  }
  db.prepare(`
    INSERT INTO place_geometries (place_id, longitude, latitude)
    VALUES (?, ?, ?)
    ON CONFLICT (place_id) DO UPDATE SET
      longitude = excluded.longitude,
      latitude = excluded.latitude
  `).run(placeId, 38 + 8 / 60 + 50.357 / 3600, 59 + 3 / 60 + 49.177 / 3600);
}
