export function up(db) {
  const placeId = "00506";
  if (!db.prepare("SELECT 1 FROM places WHERE id = ? AND name = 'Долинская'").get(placeId)) {
    throw new Error("The Dolinskaya place card was not found.");
  }
  db.prepare(`
    INSERT INTO place_geometries (place_id, longitude, latitude)
    VALUES (?, ?, ?)
    ON CONFLICT (place_id) DO UPDATE SET
      longitude = excluded.longitude,
      latitude = excluded.latitude
  `).run(placeId, 38 + 1 / 60 + 36.77 / 3600, 59 + 5 / 60 + 55.827 / 3600);
}
