export function up(db) {
  const placeId = "00514";
  if (!db.prepare("SELECT 1 FROM places WHERE id = ? AND name = 'Лобаново'").get(placeId)) {
    throw new Error("The Lobanovo place card was not found.");
  }
  db.prepare(`
    INSERT INTO place_geometries (place_id, longitude, latitude)
    VALUES (?, ?, ?)
    ON CONFLICT (place_id) DO UPDATE SET
      longitude = excluded.longitude,
      latitude = excluded.latitude
  `).run(placeId, 38 + 11 / 60 + 40.079 / 3600, 59 + 8 / 60 + 46.892 / 3600);
}
