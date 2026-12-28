export function up(db) {
  const placeId = "00501";
  if (!db.prepare("SELECT 1 FROM places WHERE id = ? AND name = 'Петютино'").get(placeId)) {
    throw new Error("The Petyutino place card was not found.");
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
    37 + 59 / 60 + 21.409 / 3600,
    59 + 7 / 60 + 28.98 / 3600,
    "Координаты: 37°59′21.409″ в. д., 59°7′28.98″ с. ш."
  );
}
