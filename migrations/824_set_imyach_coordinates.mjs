export function up(db) {
  const placeId = "00516";
  if (!db.prepare("SELECT 1 FROM places WHERE id = ? AND name = 'Имяч'").get(placeId)) {
    throw new Error("The Imyach place card was not found.");
  }
  db.prepare(`
    INSERT INTO place_geometries (place_id, longitude, latitude)
    VALUES (?, ?, ?)
    ON CONFLICT (place_id) DO UPDATE SET
      longitude = excluded.longitude,
      latitude = excluded.latitude
  `).run(placeId, 38 + 11 / 60 + 30.939 / 3600, 59 + 6 / 60 + 51.091 / 3600);
}
