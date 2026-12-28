export function up(db) {
  const placeId = "00509";
  if (!db.prepare("SELECT 1 FROM places WHERE id = ? AND name = 'Варгучино'").get(placeId)) {
    throw new Error("The Varguchino place card was not found.");
  }
  db.prepare(`
    INSERT INTO place_geometries (place_id, longitude, latitude, location_note)
    VALUES (?, ?, ?, ?)
    ON CONFLICT (place_id) DO UPDATE SET
      longitude = excluded.longitude,
      latitude = excluded.latitude,
      location_note = excluded.location_note
  `).run(
    placeId,
    38 + 1 / 60 + 1.395 / 3600,
    59 + 6 / 60 + 37.563 / 3600,
    "Координаты: 38°1′1.395″ в. д., 59°6′37.563″ с. ш."
  );
}
