export function up(db) {
  const placeId = "00409";
  if (!db.prepare("SELECT 1 FROM places WHERE id = ? AND name = 'Подсосенный'").get(placeId)) {
    throw new Error("The Подсосенный place card was not found.");
  }
  db.prepare(`
    INSERT INTO place_geometries (place_id, longitude, latitude, location_note)
    VALUES (?, ?, ?, NULL)
    ON CONFLICT (place_id) DO UPDATE SET
      longitude = excluded.longitude,
      latitude = excluded.latitude,
      location_note = NULL
  `).run(placeId, 38.05596388888889, 59.01875888888889);
}
