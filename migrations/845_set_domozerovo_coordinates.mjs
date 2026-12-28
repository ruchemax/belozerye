export function up(db) {
  const placeId = "00513";
  if (!db.prepare("SELECT 1 FROM places WHERE id = ? AND name = 'Домозерово'").get(placeId)) {
    throw new Error("The Domozerovo place card was not found.");
  }
  db.prepare(`
    INSERT INTO place_geometries (place_id, longitude, latitude)
    VALUES (?, ?, ?)
    ON CONFLICT (place_id) DO UPDATE SET
      longitude = excluded.longitude,
      latitude = excluded.latitude
  `).run(placeId, 38 + 10 / 60 + 42.507 / 3600, 59 + 2 / 60 + 1.792 / 3600);
}
