export function up(db) {
  const placeId = "00506";
  if (!db.prepare("SELECT 1 FROM places WHERE id = ? AND name = 'Полинская'").get(placeId)) {
    throw new Error("The Polinskaya place card was not found.");
  }
  db.prepare(`
    INSERT INTO place_geometries (place_id, longitude, latitude)
    VALUES (?, ?, ?)
    ON CONFLICT (place_id) DO UPDATE SET
      longitude = excluded.longitude,
      latitude = excluded.latitude
  `).run(placeId, 38 + 8 / 60 + 24.26 / 3600, 59 + 7 / 60 + 29.505 / 3600);
}
