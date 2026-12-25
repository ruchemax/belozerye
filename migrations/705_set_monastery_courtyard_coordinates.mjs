export function up(db) {
  const placeId = "00495";
  if (!db.prepare("SELECT 1 FROM places WHERE id = ? AND type_code = 'dvor'").get(placeId)) {
    throw new Error("The monastery courtyard card was not found.");
  }
  db.prepare(`
    INSERT INTO place_geometries (place_id, longitude, latitude)
    VALUES (?, ?, ?)
    ON CONFLICT (place_id) DO UPDATE SET
      longitude = excluded.longitude, latitude = excluded.latitude
  `).run(placeId, 38.12652111111111, 59.19761222222222);
}
