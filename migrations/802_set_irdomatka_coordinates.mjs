export function up(db) {
  const placeId = "00507";
  if (!db.prepare("SELECT 1 FROM places WHERE id = ? AND name = 'Ирдоматка'").get(placeId)) {
    throw new Error("The Irdomatka place card was not found.");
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
    38 + 6 / 60 + 10.914 / 3600,
    59 + 6 / 60 + 49.359 / 3600,
    "Координаты: 38°6′10.914″ в. д., 59°6′49.359″ с. ш."
  );
}
