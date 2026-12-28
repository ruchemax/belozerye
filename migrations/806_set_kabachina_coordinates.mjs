export function up(db) {
  const placeId = "00510";
  if (!db.prepare("SELECT 1 FROM places WHERE id = ? AND name = 'Кабачина'").get(placeId)) {
    throw new Error("The Kabachina place card was not found.");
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
    37 + 58 / 60 + 43.875 / 3600,
    59 + 5 / 60 + 58.204 / 3600,
    "Координаты: 37°58′43.875″ в. д., 59°5′58.204″ с. ш."
  );
}
