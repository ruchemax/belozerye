export function up(db) {
  const placeId = "00500";
  if (!db.prepare("SELECT 1 FROM places WHERE id = ? AND name = 'Онтонова'").get(placeId)) {
    throw new Error("The Ontonova place card was not found.");
  }
  db.prepare(`
    INSERT INTO place_geometries (place_id, longitude, latitude)
    VALUES (?, ?, ?)
    ON CONFLICT (place_id) DO UPDATE SET
      longitude = excluded.longitude,
      latitude = excluded.latitude
  `).run(placeId, 38 + 29.828 / 3600, 59 + 7 / 60 + 47.818 / 3600);
}
