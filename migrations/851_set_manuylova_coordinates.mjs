export function up(db) {
  const placeId = "00189";
  if (!db.prepare("SELECT 1 FROM places WHERE id = ? AND name = 'Мануйлова'").get(placeId)) {
    throw new Error("The Manuylova place card was not found.");
  }
  db.prepare(`
    INSERT INTO place_geometries (place_id, longitude, latitude)
    VALUES (?, ?, ?)
    ON CONFLICT (place_id) DO UPDATE SET
      longitude = excluded.longitude,
      latitude = excluded.latitude
  `).run(placeId, 38 + 35 / 60 + 33.529 / 3600, 59 + 14 / 60 + 16.738 / 3600);
}
