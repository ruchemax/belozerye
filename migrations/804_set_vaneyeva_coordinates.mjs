export function up(db) {
  const placeId = "00505";
  if (!db.prepare("SELECT 1 FROM places WHERE id = ? AND name = 'Ванеева'").get(placeId)) {
    throw new Error("The Vaneyeva place card was not found.");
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
    38 + 4 / 60 + 45.694 / 3600,
    59 + 6 / 60 + 47.93 / 3600,
    "Координаты: 38°4′45.694″ в. д., 59°6′47.93″ с. ш."
  );
}
