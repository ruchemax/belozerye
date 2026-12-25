export function up(db) {
  const placeId = "00497";
  if (!db.prepare("SELECT 1 FROM places WHERE id = ? AND name = 'Жарская'").get(placeId)) {
    throw new Error("The Жарская place card was not found.");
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
    38.07582277777778,
    59.00993222222222,
    "Координаты: 38°4′32.962″ в. д., 59°0′35.756″ с. ш."
  );
}
