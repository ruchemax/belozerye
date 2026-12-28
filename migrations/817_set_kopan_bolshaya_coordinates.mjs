export function up(db) {
  const placeId = "00504";
  if (!db.prepare("SELECT 1 FROM places WHERE id = ? AND name = 'Копань Большая'").get(placeId)) {
    throw new Error("The Kopan Bolshaya place card was not found.");
  }
  db.prepare(`
    INSERT INTO place_geometries (place_id, longitude, latitude)
    VALUES (?, ?, ?)
    ON CONFLICT (place_id) DO UPDATE SET
      longitude = excluded.longitude,
      latitude = excluded.latitude
  `).run(placeId, 38 + 1 / 60 + 19.118 / 3600, 59 + 11 / 60 + 51.968 / 3600);
}
